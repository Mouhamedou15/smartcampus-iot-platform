from common.base_sensor import BaseSensor
from common.config import config
from common.utils import generate_device_id, correlate_noise_with_occupation

class NoiseSensor(BaseSensor):
    """
    Capteur de bruit pour bibliothèque
    Niveau de bruit corrélé à l'occupation
    """
    
    def __init__(self, occupation_sensor, max_occupation=60):
        """
        Initialise le capteur de bruit
        
        Args:
            occupation_sensor: Référence au capteur d'occupation
            max_occupation (int): Occupation maximale
        """
        device_id = generate_device_id("NOISE", "zone2", "Library")
        
        super().__init__(
            device_id=device_id,
            sensor_type="noise",
            zone="zone2",
            location="Library",
            unit="dB"
        )
        
        self.occupation_sensor = occupation_sensor
        self.max_occupation = max_occupation
    
    def read_value(self):
        """
        Lit le niveau de bruit (corrélé à l'occupation)
        
        Returns:
            float: Niveau de bruit en dB
        """
        # Récupérer l'occupation actuelle
        occupation = self.occupation_sensor.current_value
        
        # Calculer bruit corrélé
        noise_level = correlate_noise_with_occupation(occupation, self.max_occupation)
        
        return noise_level
    
    def get_publish_topic(self):
        """
        Retourne le topic MQTT pour publier
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic('zone2', 'library', sensor_type='noise')


# Test standalone
if __name__ == "__main__":
    from zone2_library.seat_occupation_sensor import SeatOccupationSensor
    
    occupation = SeatOccupationSensor(total_seats=60)
    occupation.set_target_occupation(40)
    
    sensor = NoiseSensor(occupation, max_occupation=60)
    sensor.start()