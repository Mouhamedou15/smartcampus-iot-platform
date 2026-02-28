import time
import threading
from zone3_parking.parking_spots_manager import ParkingSpotsManager
from zone3_parking.camera_simulator import CameraSimulator
from zone3_parking.barrier_actuator import BarrierActuator
from common.logger import setup_logger
from common.config import config

logger = setup_logger("Zone3")

def main():
    """
    Lance le parking (Zone 3)
    """
    logger.info("=" * 60)
    logger.info("🚗 DÉMARRAGE ZONE 3 - PARKING")
    logger.info("=" * 60)
    
    # Configuration
    total_spots = config.parking['total_spots']
    
    logger.info(f"Places totales: {total_spots}")
    logger.info(f"Plaques autorisées: {len(config.parking['authorized_plates'])}")
    
    # Créer les composants
    parking_manager = ParkingSpotsManager(total_spots=total_spots)
    camera = CameraSimulator(parking_manager)
    barrier = BarrierActuator()
    
    # Définir occupation initiale (50%)
    parking_manager.set_initial_occupation(0.5)
    
    # Démarrer les composants dans des threads séparés
    components = [
        ("Parking Spots Manager", parking_manager),
        ("Camera", camera),
        ("Barrier", barrier)
    ]
    
    threads = []
    
    logger.info("\n🚀 Démarrage de tous les composants...")
    
    for name, component in components:
        thread = threading.Thread(target=component.start, daemon=True)
        thread.start()
        threads.append(thread)
        logger.info(f"   ✅ {name} démarré")
        time.sleep(2)  # Délai entre composants
    
    logger.info("\n✅ Zone 3 - Parking opérationnel")
    logger.info(f"📊 État initial: {parking_manager.get_available_spots()}/{total_spots} places disponibles")
    logger.info("💡 Appuyez sur Ctrl+C pour arrêter\n")
    
    try:
        # Boucle principale - Afficher stats périodiquement
        while True:
            time.sleep(30)
            available = parking_manager.get_available_spots()
            occupied = parking_manager.get_occupied_spots()
            logger.info(f"📊 Occupation parking: {occupied}/{total_spots} ({(occupied/total_spots)*100:.1f}%)")
            
    except KeyboardInterrupt:
        logger.info("\n🛑 Arrêt de la Zone 3...")
        
        # Arrêter tous les composants
        for name, component in components:
            component.stop()
        
        logger.info("✅ Zone 3 arrêtée proprement")


if __name__ == "__main__":
    main()