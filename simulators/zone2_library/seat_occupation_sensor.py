from common.base_sensor import BaseSensor
from common.config import config
from common.utils import generate_device_id, generate_realistic_value

class SeatOccupationSensor(BaseSensor):
    """
    Capteur d'occupation des places en bibliothèque
    Mesure le nombre de places occupées (0-60)
    """
    
    def __init__(self, total_seats=60):
        """
        Initialise le capteur d'occupation de places
        
        Args:
            total_seats (int): Nombre total de places
        """
        device_id = generate_device_id("OCCUPATION", "zone2", "Library")
        
        super().__init__(
            device_id=device_id,
            sensor_type="occupation",
            zone="zone2",
            location="Library",
            unit="seats"
        )
        
        self.total_seats = total_seats
        self.target_occupation = 0
        self.current_value = 0
    
    def set_target_occupation(self, target):
        """
        Définit l'occupation cible
        
        Args:
            target (int): Nombre de places occupées cible
        """
        self.target_occupation = min(target, self.total_seats)
    
    def increment_occupation(self, amount=1):
        """
        Augmente l'occupation (entrée RFID)
        
        Args:
            amount (int): Nombre de places à ajouter
        """
        self.target_occupation = min(self.target_occupation + amount, self.total_seats)
        self.logger.debug(f"➕ Occupation augmentée: {self.target_occupation}/{self.total_seats}")
    
    def decrement_occupation(self, amount=1):
        """
        Diminue l'occupation (sortie RFID)
        
        Args:
            amount (int): Nombre de places à retirer
        """
        self.target_occupation = max(self.target_occupation - amount, 0)
        self.logger.debug(f"➖ Occupation diminuée: {self.target_occupation}/{self.total_seats}")
    
    def read_value(self):
        """
        Lit le nombre de places occupées
        Transition progressive vers la cible
        
        Returns:
            int: Nombre de places occupées
        """
        # Transition progressive
        self.current_value = generate_realistic_value(
            current_value=self.current_value,
            target_value=self.target_occupation,
            step=3,  # Changement max de 3 places à la fois
            noise=1  # Variabilité ±1 place
        )
        
        # Limiter entre 0 et total
        self.current_value = max(0, min(self.total_seats, int(self.current_value)))
        
        return self.current_value
    
    def get_publish_topic(self):
        """
        Retourne le topic MQTT pour publier
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic('zone2', 'library', sensor_type='occupation')
    
    def get_occupation_rate(self):
        """
        Retourne le taux d'occupation en pourcentage
        
        Returns:
            float: Taux d'occupation (0-100%)
        """
        return (self.current_value / self.total_seats) * 100


# Test standalone
if __name__ == "__main__":
    sensor = SeatOccupationSensor(total_seats=60)
    sensor.set_target_occupation(35)  # Simuler 35 places occupées
    sensor.start()