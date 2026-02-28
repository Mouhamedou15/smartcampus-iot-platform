import time
import threading
from zone1_classroom.occupation_sensor import OccupationSensor
from zone1_classroom.co2_sensor import CO2Sensor
from zone1_classroom.light_sensor import LightSensor
from zone1_classroom.ventilation_actuator import VentilationActuator
from zone1_classroom.lights_actuator import LightsActuator
from common.logger import setup_logger

class ClassroomSimulator:
    """
    Simulateur complet d'une salle de classe
    Orchestre tous les capteurs et actionneurs
    """
    
    def __init__(self, room_id, max_capacity=50):
        """
        Initialise le simulateur de salle
        
        Args:
            room_id (str): ID de la salle (ex: A101)
            max_capacity (int): Capacité maximale
        """
        self.room_id = room_id
        self.logger = setup_logger(f"Classroom.{room_id}")
        
        # Créer les capteurs
        self.occupation_sensor = OccupationSensor(room_id, max_capacity)
        self.co2_sensor = CO2Sensor(room_id, self.occupation_sensor, max_capacity)
        self.light_sensor = LightSensor(room_id)
        
        # Créer les actionneurs
        self.ventilation = VentilationActuator(room_id)
        self.lights = LightsActuator(room_id)
        
        self.running = False
        self.threads = []
    
    def set_occupation_target(self, target):
        """
        Définit l'occupation cible
        
        Args:
            target (int): Nombre de personnes cible
        """
        self.occupation_sensor.set_target_occupation(target)
    
    def start(self):
        """
        Démarre tous les composants de la salle
        """
        self.logger.info(f"🚀 Démarrage simulation salle {self.room_id}")
        self.running = True
        
        # Démarrer chaque composant dans son propre thread
        components = [
            self.occupation_sensor,
            self.co2_sensor,
            self.light_sensor,
            self.ventilation,
            self.lights
        ]
        
        for component in components:
            thread = threading.Thread(target=component.start, daemon=True)
            thread.start()
            self.threads.append(thread)
            time.sleep(0.5)  # Délai entre chaque démarrage
        
        self.logger.info(f"✅ Salle {self.room_id} - Tous les composants démarrés")
    
    def stop(self):
        """
        Arrête tous les composants
        """
        self.logger.info(f"🛑 Arrêt simulation salle {self.room_id}")
        self.running = False
        
        # Arrêter tous les composants
        components = [
            self.occupation_sensor,
            self.co2_sensor,
            self.light_sensor,
            self.ventilation,
            self.lights
        ]
        
        for component in components:
            component.stop()


# Test standalone - 1 salle
if __name__ == "__main__":
    classroom = ClassroomSimulator("A101")
    classroom.set_occupation_target(30)  # Simuler 30 personnes
    
    try:
        classroom.start()
        
        # Laisser tourner
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        print("\n🛑 Arrêt demandé...")
        classroom.stop()