import random
from common.base_sensor import BaseSensor
from common.config import config
from common.utils import generate_device_id, generate_realistic_value

class OccupationSensor(BaseSensor):
    """
    Capteur d'occupation pour salle de classe
    Mesure le nombre de personnes présentes (0-50)
    """
    
    def __init__(self, room_id, max_capacity=50):
        """
        Initialise le capteur d'occupation
        
        Args:
            room_id (str): ID de la salle (ex: A101)
            max_capacity (int): Capacité maximale de la salle
        """
        device_id = generate_device_id("OCCUPATION", "zone1", room_id)
        
        super().__init__(
            device_id=device_id,
            sensor_type="occupation",
            zone="zone1",
            location=f"Classroom{room_id}",
            unit="persons"
        )
        
        self.room_id = room_id
        self.max_capacity = max_capacity
        self.target_occupation = 0
        self.current_value = 0
    
    def set_target_occupation(self, target):
        """
        Définit l'occupation cible (utilisé par les scénarios)
        
        Args:
            target (int): Occupation cible
        """
        self.target_occupation = min(target, self.max_capacity)
    
    def read_value(self):
        """
        Lit le nombre de personnes présentes
        Transition progressive vers la cible
        
        Returns:
            int: Nombre de personnes
        """
        # Transition progressive vers la cible
        self.current_value = generate_realistic_value(
            current_value=self.current_value,
            target_value=self.target_occupation,
            step=5,  # Changement max de 5 personnes à la fois
            noise=2   # Variabilité ±2 personnes
        )
        
        # Limiter entre 0 et capacité max
        self.current_value = max(0, min(self.max_capacity, int(self.current_value)))
        
        return self.current_value
    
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
            sensor_type='occupation'
        )
    
    def get_occupation_rate(self):
        """
        Retourne le taux d'occupation en pourcentage
        
        Returns:
            float: Taux d'occupation (0-100%)
        """
        return (self.current_value / self.max_capacity) * 100


# Test standalone
if __name__ == "__main__":
    sensor = OccupationSensor("A101")
    sensor.set_target_occupation(30)  # Simuler 30 personnes
    sensor.start()