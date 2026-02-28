from common.base_sensor import BaseSensor
from common.config import config
from common.utils import generate_device_id, correlate_co2_with_occupation

class CO2Sensor(BaseSensor):
    """
    Capteur de CO2 pour salle de classe
    Niveau de CO2 corrélé à l'occupation
    """
    
    def __init__(self, room_id, occupation_sensor, max_capacity=50):
        """
        Initialise le capteur de CO2
        
        Args:
            room_id (str): ID de la salle (ex: A101)
            occupation_sensor: Référence au capteur d'occupation
            max_capacity (int): Capacité maximale
        """
        device_id = generate_device_id("CO2", "zone1", room_id)
        
        super().__init__(
            device_id=device_id,
            sensor_type="co2",
            zone="zone1",
            location=f"Classroom{room_id}",
            unit="ppm"
        )
        
        self.room_id = room_id
        self.occupation_sensor = occupation_sensor
        self.max_capacity = max_capacity
    
    def read_value(self):
        """
        Lit le niveau de CO2 (corrélé à l'occupation)
        
        Returns:
            float: Niveau de CO2 en ppm
        """
        # Récupérer l'occupation actuelle
        occupation = self.occupation_sensor.current_value
        
        # Calculer CO2 corrélé
        co2_level = correlate_co2_with_occupation(occupation, self.max_capacity)
        
        return co2_level
    
    def get_publish_topic(self):
        """
        Retourne le topic MQTT pour publier
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic(
            'zone1', 
            'classroom', 
            room_id=self.room_id, 
            sensor_type='co2'
        )


# Test standalone
if __name__ == "__main__":
    from zone1_classroom.occupation_sensor import OccupationSensor
    
    occupation = OccupationSensor("A101")
    occupation.set_target_occupation(40)
    
    sensor = CO2Sensor("A101", occupation)
    sensor.start()