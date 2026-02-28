import random
import time
import threading
from common.mqtt_client import MQTTClient
from common.config import config
from common.logger import setup_logger
from common.utils import get_timestamp_iso, generate_license_plate


class CameraSimulator:
    """Caméra simulée. Détecte entrées/sorties et met à jour le parking."""

    def __init__(self, parking_manager):
        self.device_id = "CAMERA_PARKING"
        self.logger = setup_logger("Camera.Parking")

        # ✅ CONNEXION PARTAGÉE ZONE 3
        self.mqtt_client = MQTTClient.get_shared("zone3")

        self.parking_manager = parking_manager
        self.authorized_plates = config.parking['authorized_plates']
        self.registered = False
        self.running = False

    def register(self):
        try:
            registration_payload = {
                "deviceId": self.device_id,
                "type": "sensor",
                "sensorType": "camera",
                "zone": "zone3",
                "location": "Parking-Entrance",
                "unit": "",
                "capabilities": ["read", "ocr"],
                "status": "online"
            }
            topic = config.get_topic('registration', '')
            success = self.mqtt_client.publish(topic, registration_payload)
            if success:
                self.registered = True
                self.logger.info(f"✅ Caméra enregistrée")
            return success
        except Exception as e:
            self.logger.error(f"Erreur enregistrement: {e}")
            return False

    def detect_vehicle(self, direction='entry'):
        if random.random() < 0.7:
            plate = random.choice(self.authorized_plates)
            authorized = True
        else:
            plate = generate_license_plate()
            authorized = False

        return {
            "device_id": self.device_id,
            "plate": plate,
            "direction": direction,
            "authorized": authorized,
            "confidence": round(random.uniform(0.85, 0.99), 2),
            "timestamp": get_timestamp_iso()
        }

    def publish_detection(self):
        try:
            available = self.parking_manager.get_available_spots()
            if available == 0:
                direction = 'exit'
            elif available == self.parking_manager.total_spots:
                direction = 'entry'
            else:
                direction = random.choice(['entry', 'exit'])

            detection = self.detect_vehicle(direction)

            direction_emoji = "🚗➡️" if direction == 'entry' else "🚗⬅️"
            auth_status = "✅" if detection['authorized'] else "❌"
            self.logger.info(
                f"{direction_emoji} {direction.upper()} - "
                f"Plaque: {detection['plate']} {auth_status}"
            )

            topic = config.get_topic('zone3', 'camera_detection')
            success = self.mqtt_client.publish(topic, detection)

            if detection['authorized']:
                if direction == 'entry':
                    self.parking_manager.occupy_random_spot()
                elif direction == 'exit':
                    self.parking_manager.free_random_spot()

            return success
        except Exception as e:
            self.logger.error(f"Erreur publication détection: {e}")
            return False

    def _run_loop(self):
        self.register()
        try:
            while self.running:
                wait_time = random.randint(15, 45)
                time.sleep(wait_time)
                self.publish_detection()
        except Exception as e:
            self.logger.error(f"Erreur boucle caméra: {e}")

    def start(self):
        if not self.mqtt_client.connected:
            if not self.mqtt_client.connect():
                self.logger.error("Connexion MQTT impossible")
                return

        self.running = True
        self.logger.info(f"🚀 Caméra démarrée")
        thread = threading.Thread(target=self._run_loop, daemon=True)
        thread.start()

    def stop(self):
        self.logger.info(f"🛑 Arrêt caméra")
        self.running = False