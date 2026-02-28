import time
import threading
from zone2_library.seat_occupation_sensor import SeatOccupationSensor
from zone2_library.noise_sensor import NoiseSensor
from zone2_library.rfid_reader import RFIDReader
from common.logger import setup_logger
from common.config import config

logger = setup_logger("Zone2")

def main():
    """
    Lance la bibliothèque (Zone 2)
    """
    logger.info("=" * 60)
    logger.info("📚 DÉMARRAGE ZONE 2 - BIBLIOTHÈQUE")
    logger.info("=" * 60)
    
    # Configuration
    total_seats = config.library['total_seats']
    
    logger.info(f"Places totales: {total_seats}")
    logger.info(f"Badges autorisés: {len(config.library['authorized_badges'])}")
    
    # Créer les capteurs
    occupation_sensor = SeatOccupationSensor(total_seats=total_seats)
    noise_sensor = NoiseSensor(occupation_sensor, max_occupation=total_seats)
    rfid_reader = RFIDReader(occupation_sensor)
    
    # Définir occupation initiale
    occupation_sensor.set_target_occupation(25)  # 25 places occupées au départ
    
    # Démarrer les composants dans des threads séparés
    components = [
        ("Occupation Sensor", occupation_sensor),
        ("Noise Sensor", noise_sensor),
        ("RFID Reader", rfid_reader)
    ]
    
    threads = []
    
    logger.info("\n🚀 Démarrage de tous les composants...")
    
    for name, component in components:
        thread = threading.Thread(target=component.start, daemon=True)
        thread.start()
        threads.append(thread)
        logger.info(f"   ✅ {name} démarré")
        time.sleep(1)
    
    logger.info("\n✅ Zone 2 - Bibliothèque opérationnelle")
    logger.info("💡 Appuyez sur Ctrl+C pour arrêter\n")
    
    try:
        # Boucle principale
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        logger.info("\n🛑 Arrêt de la Zone 2...")
        
        # Arrêter tous les composants
        for name, component in components:
            component.stop()
        
        logger.info("✅ Zone 2 arrêtée proprement")


if __name__ == "__main__":
    main()