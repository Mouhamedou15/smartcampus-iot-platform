from abc import ABC, abstractmethod
import time
import threading
from common.mqtt_client import MQTTClient
from common.logger import setup_logger
from common.config import config
from common.utils import get_timestamp_iso
"""
Classe abstraite pour tous les capteurs. Gère enregistrement MQTT, publication et gestion des threads.

"""

class BaseSensor(ABC):
    """
    Capteur IoT utilisant un client MQTT PARTAGÉ par zone.
    Chaque capteur publie dans son propre thread mais partage la connexion.
    """

    def __init__(self, device_id, sensor_type, zone, location, unit=None):
        self.device_id = device_id
        self.sensor_type = sensor_type
        self.zone = zone
        self.location = location
        self.unit = unit

        self.logger = setup_logger(f"Sensor.{device_id}")

        # ✅ UNE SEULE CONNEXION PAR ZONE
        self.mqtt_client = MQTTClient.get_shared(zone)

        self.registered = False
        self.running = False
        self.current_value = 0
        self._thread = None

    def register(self):
        try:
            registration_payload = {
                "deviceId": self.device_id,
                "type": "sensor",
                "sensorType": self.sensor_type,
                "zone": self.zone,
                "location": self.location,
                "unit": self.unit,
                "capabilities": ["read"],
                "status": "online"
            }
            topic = config.get_topic('registration', '')
            success = self.mqtt_client.publish(topic, registration_payload)
            if success:
                self.registered = True
                self.logger.info(f"✅ {self.device_id} enregistré")
            return success
        except Exception as e:
            self.logger.error(f"Erreur enregistrement: {e}")
            return False

    @abstractmethod
    def read_value(self):
        pass

    @abstractmethod
    def get_publish_topic(self):
        pass

    def publish_data(self):
        try:
            value = self.read_value()
            self.current_value = value
            payload = {
                "device_id": self.device_id,
                "value": value,
                "unit": self.unit,
                "timestamp": get_timestamp_iso()
            }
            topic = self.get_publish_topic()
            return self.mqtt_client.publish(topic, payload)
        except Exception as e:
            self.logger.error(f"Erreur publication: {e}")
            return False

    def _publish_loop(self):
        """Boucle de publication dans un thread dédié."""
        self.register()
        try:
            while self.running:
                self.publish_data()
                time.sleep(config.publish_interval)
        except Exception as e:
            self.logger.error(f"Erreur boucle publication: {e}")

    def start(self):
        """
        Démarre le capteur. Connexion partagée, thread dédié à la publication.
        """
        # S'assurer que la connexion partagée est active
        if not self.mqtt_client.connected:
            if not self.mqtt_client.connect():
                self.logger.error(f"❌ Connexion impossible pour {self.device_id}")
                return

        self.running = True
        self.logger.info(f"🚀 Capteur {self.device_id} démarré")

        # Thread de publication
        self._thread = threading.Thread(target=self._publish_loop, daemon=True)
        self._thread.start()

    def stop(self):
        self.logger.info(f"🛑 Arrêt capteur {self.device_id}")
        self.running = False
        # NE PAS déconnecter le client partagé ici