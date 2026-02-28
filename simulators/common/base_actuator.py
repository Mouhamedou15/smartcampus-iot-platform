from abc import ABC, abstractmethod
import time
import json
import threading
from common.mqtt_client import MQTTClient
from common.logger import setup_logger
from common.config import config
from common.utils import get_timestamp_iso


class BaseActuator(ABC):
    """
    Classe abstraite pour tous les actionneurs. Gère enregistrement, souscription aux commandes M.
    """

    def __init__(self, device_id, actuator_type, zone, location):
        self.device_id = device_id
        self.actuator_type = actuator_type
        self.zone = zone
        self.location = location

        self.logger = setup_logger(f"Actuator.{device_id}")

        # ✅ UNE SEULE CONNEXION PAR ZONE
        self.mqtt_client = MQTTClient.get_shared(zone)

        self.registered = False
        self.running = False
        self.current_state = "idle"

    def register(self):
        try:
            registration_payload = {
                "deviceId": self.device_id,
                "type": "actuator",
                "sensorType": self.actuator_type,
                "zone": self.zone,
                "location": self.location,
                "unit": "",
                "capabilities": ["write"],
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
    def get_command_topic(self):
        pass

    @abstractmethod
    def get_state_topic(self):
        pass

    @abstractmethod
    def execute_action(self, action, parameters):
        pass

    def handle_command(self, topic, payload):
        try:
            command = json.loads(payload)
            action = command.get('action')
            self.logger.info(f"📥 Commande reçue: {action}")
            # Exécuter dans un thread pour ne pas bloquer
            thread = threading.Thread(
                target=self.execute_action,
                args=(action, command),
                daemon=True
            )
            thread.start()
        except Exception as e:
            self.logger.error(f"Erreur traitement commande: {e}")

    def publish_state(self, state, details=None):
        try:
            self.current_state = state
            payload = {
                "device_id": self.device_id,
                "state": state,
                "timestamp": get_timestamp_iso()
            }
            if details:
                payload.update(details)
            topic = self.get_state_topic()
            return self.mqtt_client.publish(topic, payload)
        except Exception as e:
            self.logger.error(f"Erreur publication état: {e}")
            return False

    def start(self):
        """
        Démarre l'actionneur. Connexion partagée.
        """
        if not self.mqtt_client.connected:
            if not self.mqtt_client.connect():
                self.logger.error(f"❌ Connexion impossible pour {self.device_id}")
                return

        self.register()

        # Souscrire au topic de commande
        command_topic = self.get_command_topic()
        self.mqtt_client.subscribe(command_topic, self.handle_command)

        self.running = True
        self.logger.info(f"🚀 Actionneur {self.device_id} démarré")
        self.publish_state("idle")

        # Thread d'attente
        self._thread = threading.Thread(target=self._wait_loop, daemon=True)
        self._thread.start()

    def _wait_loop(self):
        """Maintient l'actionneur actif."""
        while self.running:
            time.sleep(1)

    def stop(self):
        self.logger.info(f"🛑 Arrêt actionneur {self.device_id}")
        self.running = False
        # NE PAS déconnecter le client partagé ici