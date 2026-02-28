from common.base_actuator import BaseActuator
from common.config import config
from common.utils import generate_device_id

class LightsActuator(BaseActuator):
    """
    Actionneur de lumières pour salle de classe
    Répond aux commandes on/off
    """
    
    def __init__(self, room_id):
        """
        Initialise l'actionneur de lumières
        
        Args:
            room_id (str): ID de la salle (ex: A101)
        """
        device_id = generate_device_id("LIGHTS", "zone1", room_id)
        
        super().__init__(
            device_id=device_id,
            actuator_type="lights",
            zone="zone1",
            location=f"Classroom{room_id}"
        )
        
        self.room_id = room_id
        self.intensity = 0
        self.is_on = False
    
    def get_command_topic(self):
        """
        Topic pour écouter les commandes
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic(
            'zone1', 
            'lights_command', 
            room_id=self.room_id
        )
    
    def get_state_topic(self):
        """
        Topic pour publier l'état
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic(
            'zone1', 
            'lights_state', 
            room_id=self.room_id
        )
    
    def execute_action(self, action, parameters):
        """
        Exécute une action (on/off)
        
        Args:
            action (str): Action (on, off)
            parameters (dict): Paramètres (intensity)
        
        Returns:
            bool: True si succès
        """
        try:
            if action == "on":
                self.intensity = parameters.get('intensity', 80)
                self.is_on = True
                
                self.logger.info(f"💡 Allumage lumières - Intensité: {self.intensity}%")
                
                # Publier état "on"
                self.publish_state("on", {"intensity": self.intensity})
                
                return True
                
            elif action == "off":
                self.logger.info("🔌 Extinction lumières")
                self.is_on = False
                self.intensity = 0
                
                # Publier état "off"
                self.publish_state("off", {"intensity": 0})
                
                return True
            
            else:
                self.logger.warning(f"Action inconnue: {action}")
                return False
                
        except Exception as e:
            self.logger.error(f"Erreur exécution action: {e}")
            return False


# Test standalone
if __name__ == "__main__":
    actuator = LightsActuator("A101")
    actuator.start()