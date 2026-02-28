import time
import json
from common.base_actuator import BaseActuator
from common.config import config
from common.utils import generate_device_id

class BarrierActuator(BaseActuator):
    """
    Actionneur de barrière automatique de parking
    Répond aux commandes open/close
    """
    
    def __init__(self):
        """
        Initialise la barrière
        """
        device_id = "BARRIER_PARKING"
        
        super().__init__(
            device_id=device_id,
            actuator_type="barrier",
            zone="zone3",
            location="Parking-Entrance"
        )
        
        self.current_state = "closed"  # closed, opening, open, closing
    
    def get_command_topic(self):
        """
        Topic pour écouter les commandes
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic('zone3', 'barrier_command')
    
    def get_state_topic(self):
        """
        Topic pour publier l'état
        
        Returns:
            str: Topic MQTT
        """
        return config.get_topic('zone3', 'barrier_state')
    
    def execute_action(self, action, parameters):
        """
        Exécute une action (open/close)
        
        Args:
            action (str): Action (open, close)
            parameters (dict): Paramètres
        
        Returns:
            bool: True si succès
        """
        try:
            if action == "open":
                self.logger.info("🚧 Commande ouverture barrière")
                
                # Séquence d'ouverture
                self.current_state = "opening"
                self.publish_state("opening")
                time.sleep(2)  # Simulation temps d'ouverture
                
                self.current_state = "open"
                self.publish_state("open")
                self.logger.info("✅ Barrière ouverte")
                
                # Auto-fermeture après 5 secondes
                time.sleep(5)
                self.logger.info("⏱️ Auto-fermeture barrière...")
                return self.execute_action("close", {})
                
            elif action == "close":
                self.logger.info("🚧 Commande fermeture barrière")
                
                # Séquence de fermeture
                self.current_state = "closing"
                self.publish_state("closing")
                time.sleep(2)  # Simulation temps de fermeture
                
                self.current_state = "closed"
                self.publish_state("closed")
                self.logger.info("✅ Barrière fermée")
                
                return True
            
            else:
                self.logger.warning(f"Action inconnue: {action}")
                return False
                
        except Exception as e:
            self.logger.error(f"Erreur exécution action: {e}")
            return False


# Test standalone
if __name__ == "__main__":
    barrier = BarrierActuator()
    barrier.start()