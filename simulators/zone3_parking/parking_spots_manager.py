import time
import threading
import random
from zone3_parking.parking_spot_sensor import ParkingSpotSensor
from common.logger import setup_logger
from common.config import config

class ParkingSpotsManager:
    """
    Gestionnaire de toutes les places de parking
    Orchestre les 30 capteurs de places
    """
    
    def __init__(self, total_spots=30):
        """
        Initialise le gestionnaire de places
        
        Args:
            total_spots (int): Nombre total de places
        """
        self.total_spots = total_spots
        self.logger = setup_logger("ParkingManager")
        
        # Créer les capteurs de places
        self.spots = []
        for spot_id in range(1, total_spots + 1):
            spot = ParkingSpotSensor(spot_id)
            self.spots.append(spot)
        
        self.running = False
        self.threads = []
    
    def set_initial_occupation(self, occupation_rate=0.5):
        """
        Définit l'occupation initiale
        
        Args:
            occupation_rate (float): Taux d'occupation (0.0 - 1.0)
        """
        num_occupied = int(self.total_spots * occupation_rate)
        
        # Occuper aléatoirement des places
        occupied_indices = random.sample(range(self.total_spots), num_occupied)
        
        for i, spot in enumerate(self.spots):
            spot.set_occupied(i in occupied_indices)
        
        self.logger.info(f"🚗 Occupation initiale: {num_occupied}/{self.total_spots} places occupées")
    
    def get_available_spots(self):
        """
        Retourne le nombre de places disponibles
        
        Returns:
            int: Nombre de places libres
        """
        return sum(1 for spot in self.spots if not spot.is_occupied)
    
    def get_occupied_spots(self):
        """
        Retourne le nombre de places occupées
        
        Returns:
            int: Nombre de places occupées
        """
        return sum(1 for spot in self.spots if spot.is_occupied)
    
    def occupy_random_spot(self):
        """
        Occupe une place libre aléatoire
        
        Returns:
            int: ID de la place occupée, ou None si parking complet
        """
        free_spots = [spot for spot in self.spots if not spot.is_occupied]
        
        if not free_spots:
            self.logger.warning("⚠️ Parking complet, aucune place libre")
            return None
        
        spot = random.choice(free_spots)
        spot.set_occupied(True)
        
        self.logger.info(f"🚗 Place {spot.spot_id} occupée - {self.get_available_spots()} places restantes")
        
        return spot.spot_id
    
    def free_random_spot(self):
        """
        Libère une place occupée aléatoire
        
        Returns:
            int: ID de la place libérée, ou None si parking vide
        """
        occupied_spots = [spot for spot in self.spots if spot.is_occupied]
        
        if not occupied_spots:
            self.logger.warning("⚠️ Parking vide, aucune place occupée")
            return None
        
        spot = random.choice(occupied_spots)
        spot.set_occupied(False)
        
        self.logger.info(f"🚙 Place {spot.spot_id} libérée - {self.get_available_spots()} places disponibles")
        
        return spot.spot_id
    
    def simulate_traffic(self):
        """
        Simule le trafic du parking (entrées/sorties aléatoires)
        """
        while self.running:
            # Attendre entre 10 et 30 secondes
            time.sleep(random.randint(10, 30))
            
            # 50% chance d'entrée, 50% chance de sortie
            if random.random() < 0.5:
                self.occupy_random_spot()
            else:
                self.free_random_spot()
    
    def start(self):
        """
        Démarre tous les capteurs de places
        """
        self.logger.info(f"🚀 Démarrage gestionnaire parking ({self.total_spots} places)")
        self.running = True
        
        # Démarrer chaque capteur dans son propre thread
        for spot in self.spots:
            thread = threading.Thread(target=spot.start, daemon=True)
            thread.start()
            self.threads.append(thread)
            time.sleep(0.1)  # Petit délai entre chaque
        
        # Démarrer simulation trafic
        traffic_thread = threading.Thread(target=self.simulate_traffic, daemon=True)
        traffic_thread.start()
        self.threads.append(traffic_thread)
        
        self.logger.info(f"✅ Tous les capteurs démarrés - {self.get_available_spots()}/{self.total_spots} places disponibles")
    
    def stop(self):
        """
        Arrête tous les capteurs
        """
        self.logger.info(f"🛑 Arrêt gestionnaire parking")
        self.running = False
        
        for spot in self.spots:
            spot.stop()


# Test standalone
if __name__ == "__main__":
    manager = ParkingSpotsManager(total_spots=30)
    manager.set_initial_occupation(0.6)  # 60% occupé
    
    try:
        manager.start()
        
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        print("\n🛑 Arrêt demandé...")
        manager.stop()