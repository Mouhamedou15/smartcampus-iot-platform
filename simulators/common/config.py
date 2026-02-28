import json
import os
from pathlib import Path
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

class Config:
    """
    Classe de configuration centralisée pour les simulateurs IoT
    Charge config.json et les variables d'environnement
    """
    
    def __init__(self):
        # Chemin du fichier config.json
        config_path = Path(__file__).parent.parent / 'config.json'
        
        # Charger config.json
        with open(config_path, 'r', encoding='utf-8') as f:
            self.config = json.load(f)
        
        # Surcharger avec variables d'environnement si présentes
        self.mqtt_broker = os.getenv('MQTT_BROKER_URL', self.config['mqtt']['broker'])
        self.mqtt_port = int(os.getenv('MQTT_BROKER_PORT', self.config['mqtt']['port']))
        self.mqtt_username = os.getenv('MQTT_USERNAME', self.config['mqtt']['username'])
        self.mqtt_password = os.getenv('MQTT_PASSWORD', self.config['mqtt']['password'])
        self.mqtt_keepalive = self.config['mqtt']['keepalive']
        self.mqtt_qos = self.config['mqtt']['qos']
        
        # Topics
        self.topics = self.config['topics']
        
        # Timing
        self.publish_interval = int(os.getenv('PUBLISH_INTERVAL', 
                                              self.config['timing']['publish_interval']))
        self.registration_retry = self.config['timing']['registration_retry']
        self.actuator_response_time = self.config['timing']['actuator_response_time']
        
        # Zones
        self.classrooms = self.config['classrooms']
        self.library = self.config['library']
        self.parking = self.config['parking']
        
        # Simulation
        self.simulation = self.config.get('simulation', {})
        self.simulation_mode = self.simulation.get('mode', 'auto')
        self.simulation_cycle_duration = int(self.simulation.get('cycle_duration', 120))
    
    def get_topic(self, zone, topic_type, **kwargs):
        """
        Construit un topic MQTT en remplaçant les placeholders
        
        Args:
            zone (str): Zone (zone1, zone2, zone3)
            topic_type (str): Type de topic (classroom, library, etc.)
            **kwargs: Valeurs pour remplacer les placeholders
        
        Returns:
            str: Topic MQTT formaté
        
        Example:
            config.get_topic('zone1', 'classroom', room_id='A101', sensor_type='co2')
            # Retourne: "campus/zone1/classroom/A101/co2"
        """
        if zone == 'registration':
            return self.topics['registration']
        
        topic_template = self.topics.get(zone, {}).get(topic_type, '')
        
        # Remplacer les placeholders
        for key, value in kwargs.items():
            topic_template = topic_template.replace(f'{{{key}}}', str(value))
        
        return topic_template

# Instance globale de configuration
config = Config()