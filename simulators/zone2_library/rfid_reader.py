import random
import time
import json
import threading
from common.mqtt_client import MQTTClient
from common.config import config
from common.logger import setup_logger
from common.utils import get_timestamp_iso, generate_badge_id

class RFIDReader:
    """
    Lecteur RFID pour bibliothèque
    Génère des événements d'entrée/sortie
    Utilise la connexion MQTT partagée de zone2
    """
    
    def __init__(self, occupation_sensor):
        """
        Initialise le lecteur RFID
        
        Args:
            occupation_sensor: Référence au capteur d'occupation
        """
        self.device_id = "RFID_LIBRARY"
        self.logger = setup_logger("RFID.Library")
        
        # ✅ Utiliser la connexion MQTT partagée zone2 (comme les autres capteurs)
        self.mqtt_client = MQTTClient.get_shared("zone2")
        
        self.occupation_sensor = occupation_sensor
        
        # ✅ Utiliser les badges depuis config
        self.authorized_badges = config.library['authorized_badges']
        
        # Générer badges non autorisés
        self.unknown_badges = [generate_badge_id() for _ in range(20)]
        
        # Historique des présences (badge_id -> timestamp entrée)
        self.present_users = {}
        
        self.registered = False
        self.running = False
        self._thread = None
    
    def register(self):
        """
        Enregistre le lecteur RFID auprès du backend
        
        Returns:
            bool: True si succès
        """
        try:
            self.logger.info(f"📝 Enregistrement lecteur RFID...")
            
            registration_payload = {
                "deviceId": self.device_id,
                "type": "sensor",
                "sensorType": "rfid",
                "zone": "zone2",
                "location": "Library",
                "unit": "",
                "capabilities": ["read", "write"],
                "status": "online"
            }
            
            topic = config.get_topic('registration', '')
            success = self.mqtt_client.publish(topic, registration_payload)
            
            if success:
                self.logger.info(f"✅ Lecteur RFID enregistré")
                self.registered = True
                time.sleep(1)
                return True
            else:
                self.logger.error(f"❌ Échec enregistrement RFID")
                return False
                
        except Exception as e:
            self.logger.error(f"Erreur enregistrement: {e}")
            return False
    
    def generate_entry_event(self):
        """
        Génère un événement d'entrée
        
        Returns:
            dict: Données de l'événement ou None
        """
        # Choisir badge autorisé (80%) ou inconnu (20%)
        if random.random() < 0.8:
            badge_id = random.choice(self.authorized_badges)
            authorized = True
        else:
            badge_id = random.choice(self.unknown_badges)
            authorized = False
        
        # Vérifier si déjà présent
        if badge_id in self.present_users:
            self.logger.debug(f"Badge {badge_id} déjà présent, ignoré")
            return None
        
        # Enregistrer la présence
        self.present_users[badge_id] = time.time()
        
        # ✅ Utiliser la méthode increment de SeatOccupationSensor
        if authorized:
            self.occupation_sensor.increment_occupation(1)
        
        event_data = {
            "device_id": self.device_id,
            "event_type": "entry",
            "badge_id": badge_id,
            "authorized": authorized,
            "timestamp": get_timestamp_iso(),
            "location": "Library_Entrance",
            "current_occupation": self.occupation_sensor.current_value,
            "total_seats": self.occupation_sensor.total_seats
        }
        
        direction_emoji = "🔵" if authorized else "🔴"
        self.logger.info(
            f"{direction_emoji} ENTRÉE - Badge: {badge_id} "
            f"({'Autorisé' if authorized else 'Non autorisé'}) - "
            f"Occupation: {self.occupation_sensor.current_value}/{self.occupation_sensor.total_seats}"
        )
        
        return event_data
    
    def generate_exit_event(self):
        """
        Génère un événement de sortie
        
        Returns:
            dict: Données de l'événement ou None
        """
        # Choisir parmi les présents
        if not self.present_users:
            self.logger.debug("Aucun utilisateur présent pour sortir")
            return None
        
        badge_id = random.choice(list(self.present_users.keys()))
        entry_time = self.present_users.pop(badge_id)
        
        # Calculer la durée de visite
        duration_minutes = int((time.time() - entry_time) / 60)
        
        # ✅ Utiliser la méthode decrement de SeatOccupationSensor
        if badge_id in self.authorized_badges:
            self.occupation_sensor.decrement_occupation(1)
        
        event_data = {
            "device_id": self.device_id,
            "event_type": "exit",
            "badge_id": badge_id,
            "authorized": True,
            "timestamp": get_timestamp_iso(),
            "location": "Library_Exit",
            "duration_minutes": duration_minutes,
            "current_occupation": self.occupation_sensor.current_value,
            "total_seats": self.occupation_sensor.total_seats
        }
        
        self.logger.info(
            f"🔴 SORTIE - Badge: {badge_id} - "
            f"Durée: {duration_minutes}min - "
            f"Occupation: {self.occupation_sensor.current_value}/{self.occupation_sensor.total_seats}"
        )
        
        return event_data
    
    def publish_event(self, event_data):
        """
        Publie un événement RFID sur le bon topic
        
        Args:
            event_data (dict): Données de l'événement
        """
        if event_data is None:
            return
        
        # ✅ Utiliser le bon topic depuis config
        topic = config.get_topic('zone2', 'rfid_events')
        self.mqtt_client.publish(topic, event_data)
    
    def handle_response(self, topic, payload):
        """
        Traite les réponses du backend (validation badge)
        
        Args:
            topic (str): Topic MQTT
            payload (str): Payload JSON
        """
        try:
            response = json.loads(payload)
            badge_id = response.get('badge_id')
            status = response.get('status')
            
            self.logger.debug(f"📩 Réponse reçue - Badge: {badge_id}, Status: {status}")
            
        except Exception as e:
            self.logger.error(f"Erreur traitement réponse: {e}")
    
    def simulate_access(self):
        """
        Simule les accès RFID avec logique intelligente selon l'occupation
        """
        while self.running:
            # Attendre entre 5 et 15 secondes
            time.sleep(random.randint(5, 15))
            
            # ✅ Logique entrée/sortie selon taux d'occupation (bonne idée de Cursor)
            occupation_rate = (
                self.occupation_sensor.current_value / 
                self.occupation_sensor.total_seats
            )
            
            if occupation_rate < 0.3:
                # Faible occupation → 80% entrée
                is_entry = random.random() < 0.8
            elif occupation_rate > 0.8:
                # Forte occupation → 80% sortie
                is_entry = random.random() < 0.2
            else:
                # Occupation moyenne → 50/50
                is_entry = random.random() < 0.5
            
            # Générer et publier l'événement
            if is_entry:
                event = self.generate_entry_event()
            else:
                event = self.generate_exit_event()
            
            if event:
                self.publish_event(event)
    
    def start(self):
        """
        Démarre le lecteur RFID (NON-BLOQUANT)
        La simulation tourne dans un thread dédié
        """
        # S'assurer que la connexion partagée est active
        if not self.mqtt_client.connected:
            if not self.mqtt_client.connect():
                self.logger.error("❌ Impossible de démarrer, connexion MQTT échouée")
                return
        
        if not self.register():
            self.logger.error("❌ Impossible de démarrer, enregistrement échoué")
            return
        
        # Souscrire aux réponses du backend
        response_topic = config.get_topic('zone2', 'rfid_response')
        self.mqtt_client.subscribe(response_topic, self.handle_response)
        
        self.running = True
        self.logger.info(f"🚀 Lecteur RFID démarré")
        
        # ✅ Lancer la simulation dans un THREAD DÉDIÉ (non-bloquant)
        self._thread = threading.Thread(target=self.simulate_access, daemon=True)
        self._thread.start()
    
    def stop(self):
        """
        Arrête le lecteur RFID
        NE PAS déconnecter le client partagé
        """
        self.logger.info(f"🛑 Arrêt lecteur RFID")
        self.running = False


# Test standalone
if __name__ == "__main__":
    from zone2_library.seat_occupation_sensor import SeatOccupationSensor
    
    occupation = SeatOccupationSensor(total_seats=60)
    occupation.set_target_occupation(20)
    
    reader = RFIDReader(occupation)
    reader.start()