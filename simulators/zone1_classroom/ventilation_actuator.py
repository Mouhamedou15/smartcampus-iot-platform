import time
from common.base_actuator import BaseActuator
from common.config import config
from common.utils import generate_device_id

class VentilationActuator(BaseActuator):
    """
    Actionneur de ventilation pour salle de classe
    Répond aux commandes start/stop
    """
    
    def __init__(self, room_id):
        """
        Initialise l'actionneur de ventilation
        
        Args:
            room_id (str): ID de la salle (ex: A101)
        """
        device_id = generate_device_id("VENTILATION", "zone1", room_id)
        
        super().__init__(
            device_id=device_id,
            actuator_type="ventilation",
            zone="zone1",
            location=f"Classroom{room_id}"
        )
        
        self.room_id = room_id
        self.intensity = 0
        self.running = False
    
    def get_command_topic(self):
        """
        Topic pour écouter les commandes
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic(
            'zone1', 
            'ventilation_command', 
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
            'ventilation_state', 
            room_id=self.room_id
        )
    
    def execute_action(self, action, parameters):
        """
        Exécute une action (start/stop)
        
        Args:
            action (str): Action (start, stop)
            parameters (dict): Paramètres (duration, intensity)
        
        Returns:
            bool: True si succès
        """
        try:
            if action == "start":
                self.intensity = parameters.get('intensity', 80)
                duration = parameters.get('duration', 10)
                
                self.logger.info(f"🌬️ Démarrage ventilation - Intensité: {self.intensity}%, Durée: {duration}min")
                
                # Publier état "running"
                self.publish_state("running", {
                    "intensity": self.intensity,
                    "duration": duration
                })
                
                # Simuler ventilation pendant la durée
                self.running = True
                
                # En pratique, on pourrait faire un timer, mais pour simplifier :
                # On garde l'état "running" et on arrêtera manuellement ou après timeout
                
                return True
                
            elif action == "stop":
                self.logger.info("🛑 Arrêt ventilation")
                self.running = False
                self.intensity = 0
                
                # Publier état "stopped"
                self.publish_state("stopped")
                
                return True
            
            else:
                self.logger.warning(f"Action inconnue: {action}")
                return False
                
        except Exception as e:
            self.logger.error(f"Erreur exécution action: {e}")
            return False


# Test standalone
if __name__ == "__main__":
    actuator = VentilationActuator("A101")
    actuator.start()