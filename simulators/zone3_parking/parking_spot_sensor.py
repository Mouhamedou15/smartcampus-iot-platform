import random
from common.base_sensor import BaseSensor
from common.config import config
from common.utils import generate_device_id

class ParkingSpotSensor(BaseSensor):
    """
    Capteur de place de parking individuelle
    Détecte si une place est occupée (True/False)
    """
    
    def __init__(self, spot_id):
        """
        Initialise le capteur de place
        
        Args:
            spot_id (int): Numéro de la place (1-30)
        """
        device_id = generate_device_id("SPOT", "zone3", f"P{spot_id:02d}")
        
        super().__init__(
            device_id=device_id,
            sensor_type="presence",
            zone="zone3",
            location=f"Parking-Spot-{spot_id}",
            unit="boolean"
        )
        
        self.spot_id = spot_id
        self.is_occupied = False
        self.target_state = False
    
    def set_occupied(self, occupied):
        """
        Définit l'état de la place
        
        Args:
            occupied (bool): True si occupée
        """
        self.target_state = occupied
        self.is_occupied = occupied
    
    def toggle_state(self):
        """
        Inverse l'état de la place (libre <-> occupée)
        """
        self.is_occupied = not self.is_occupied
        self.target_state = self.is_occupied
    
    def read_value(self):
        """
        Lit l'état de la place
        
        Returns:
            int: 1 si occupée, 0 si libre
        """
        return 1 if self.is_occupied else 0
    
    def get_publish_topic(self):
        """
        Retourne le topic MQTT pour publier
        
        Returns:
            str: Topic MQTT
        """
        # Format: campus/zone3/parking/spot/P01  (presence par place)
        return f"campus/zone3/parking/spot/P{self.spot_id:02d}"


# Test standalone
if __name__ == "__main__":
    sensor = ParkingSpotSensor(spot_id=1)
    sensor.set_occupied(True)
    sensor.start()