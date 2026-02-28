from common.base_sensor import BaseSensor
from common.config import config
from common.utils import generate_device_id, generate_random_value
from datetime import datetime

class LightSensor(BaseSensor):
    """
    Capteur de luminosité pour salle de classe
    Mesure en lux (0-1000)
    Varie selon l'heure de la journée
    """
    
    def __init__(self, room_id):
        """
        Initialise le capteur de luminosité
        
        Args:
            room_id (str): ID de la salle (ex: A101)
        """
        device_id = generate_device_id("LIGHT", "zone1", room_id)
        
        super().__init__(
            device_id=device_id,
            sensor_type="light",
            zone="zone1",
            location=f"Classroom{room_id}",
            unit="lux"
        )
        
        self.room_id = room_id
    
    def read_value(self):
        """
        Lit le niveau de luminosité
        Varie selon l'heure (jour/nuit)
        
        Returns:
            float: Luminosité en lux
        """
        current_hour = datetime.now().hour
        
        # Jour (8h-18h) : Lumineux
        if 8 <= current_hour < 18:
            return generate_random_value(400, 800, decimals=0)
        
        # Aube/Crépuscule (6h-8h, 18h-20h) : Moyen
        elif (6 <= current_hour < 8) or (18 <= current_hour < 20):
            return generate_random_value(200, 400, decimals=0)
        
        # Nuit (20h-6h) : Sombre
        else:
            return generate_random_value(50, 150, decimals=0)
    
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
            sensor_type='light'
        )


# Test standalone
if __name__ == "__main__":
    sensor = LightSensor("A101")
    sensor.start()