import paho.mqtt.client as mqtt
import json
import time
import threading
from common.logger import setup_logger
from common.config import config


class MQTTClient:
    """
    Client MQTT partagé par zone (Singleton).
    3 connexions seulement au lieu de 60 !
    """

    _shared_clients = {}
    _lock = threading.Lock()

    @classmethod
    def get_shared(cls, zone_name):
        """Retourne un client partagé pour une zone."""
        with cls._lock:
            if zone_name not in cls._shared_clients:
                client = cls(f"smartcampus-{zone_name}")
                cls._shared_clients[zone_name] = client
            return cls._shared_clients[zone_name]

    def __init__(self, client_id):
        self.client_id = client_id
        self.logger = setup_logger(f"MQTT.{client_id}")
        self.client = mqtt.Client(client_id=client_id, protocol=mqtt.MQTTv311)

        self.client.on_connect = self._on_connect
        self.client.on_disconnect = self._on_disconnect
        self.client.on_message = self._on_message

        self.message_handlers = {}
        self._handlers_lock = threading.Lock()
        self._connect_lock = threading.Lock()
        self.connected = False

    def _on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            self.logger.info(f"✅ Connecté au broker MQTT")
            self.connected = True
            with self._handlers_lock:
                for topic in self.message_handlers:
                    self.client.subscribe(topic, qos=config.mqtt_qos)
        else:
            self.logger.error(f"❌ Échec connexion MQTT, code: {rc}")
            self.connected = False

    def _on_disconnect(self, client, userdata, rc):
        self.connected = False
        if rc != 0:
            self.logger.warning(f"⚠️ Déconnexion inattendue (code: {rc}), reconnexion auto...")

    def _on_message(self, client, userdata, message):
        try:
            topic = message.topic
            payload = message.payload.decode('utf-8')
            with self._handlers_lock:
                for pattern, handler in self.message_handlers.items():
                    if pattern in topic or pattern == topic:
                        handler(topic, payload)
                        return
        except Exception as e:
            self.logger.error(f"Erreur traitement message: {e}")

    def connect(self):
        """Connexion thread-safe, évite les doubles connexions."""
        with self._connect_lock:
            if self.connected:
                return True
            try:
                if config.mqtt_username and config.mqtt_password:
                    self.client.username_pw_set(
                        config.mqtt_username, config.mqtt_password
                    )
                self.client.reconnect_delay_set(min_delay=1, max_delay=30)
                self.logger.info(
                    f"Connexion au broker {config.mqtt_broker}:{config.mqtt_port}..."
                )
                self.client.connect(
                    config.mqtt_broker,
                    config.mqtt_port,
                    config.mqtt_keepalive
                )
                self.client.loop_start()

                timeout = 10
                start = time.time()
                while not self.connected and (time.time() - start) < timeout:
                    time.sleep(0.1)

                if not self.connected:
                    self.logger.error("Timeout connexion MQTT")
                    return False
                return True

            except Exception as e:
                self.logger.error(f"Erreur connexion MQTT: {e}")
                return False

    def disconnect(self):
        self.logger.info("Déconnexion du broker MQTT...")
        self.client.loop_stop()
        self.client.disconnect()
        self.connected = False

    def publish(self, topic, payload, qos=None):
        if not self.connected:
            self.logger.error("❌ Pas connecté au broker MQTT")
            return False
        try:
            if isinstance(payload, dict):
                payload = json.dumps(payload)
            qos = qos if qos is not None else config.mqtt_qos
            result = self.client.publish(topic, payload, qos=qos)
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                self.logger.debug(f"📤 Publié sur {topic}")
                return True
            else:
                self.logger.error(f"❌ Échec publication, code: {result.rc}")
                return False
        except Exception as e:
            self.logger.error(f"Erreur publication: {e}")
            return False

    def subscribe(self, topic, handler=None):
        if not self.connected:
            self.logger.error("❌ Pas connecté au broker MQTT")
            return False
        try:
            result, mid = self.client.subscribe(topic, qos=config.mqtt_qos)
            if result == mqtt.MQTT_ERR_SUCCESS:
                self.logger.info(f"✅ Souscrit au topic: {topic}")
                if handler:
                    with self._handlers_lock:
                        self.message_handlers[topic] = handler
                return True
            else:
                self.logger.error(f"❌ Échec souscription: {topic}")
                return False
        except Exception as e:
            self.logger.error(f"Erreur souscription: {e}")
            return False

    def add_message_handler(self, topic_pattern, handler):
        with self._handlers_lock:
            self.message_handlers[topic_pattern] = handler