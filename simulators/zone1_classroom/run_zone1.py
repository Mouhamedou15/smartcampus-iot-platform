import time
from zone1_classroom.classroom_simulator import ClassroomSimulator
from common.logger import setup_logger
from common.config import config

logger = setup_logger("Zone1")

def main():
    """
    Lance les 5 salles de la zone 1
    """
    logger.info("=" * 60)
    logger.info("🏫 DÉMARRAGE ZONE 1 - SALLES DE COURS")
    logger.info("=" * 60)
    
    # Récupérer les salles depuis la config
    rooms = config.classrooms['rooms']
    max_capacity = config.classrooms['max_capacity']
    
    logger.info(f"Salles à simuler: {', '.join(rooms)}")
    
    # Créer les simulateurs de salles
    classrooms = []
    
    for room_id in rooms:
        classroom = ClassroomSimulator(room_id, max_capacity)
        classrooms.append(classroom)
    
    # Définir des occupations cibles différentes (simulation)
    occupations = [35, 42, 28, 45, 30]  # Occupation pour chaque salle
    
    for classroom, occupation in zip(classrooms, occupations):
        classroom.set_occupation_target(occupation)
    
    # Démarrer toutes les salles
    logger.info("\n🚀 Démarrage de toutes les salles...")
    
    for classroom in classrooms:
        classroom.start()
        time.sleep(2)  # Délai entre chaque salle
    
    logger.info("\n✅ Zone 1 - Toutes les salles opérationnelles")
    logger.info("💡 Appuyez sur Ctrl+C pour arrêter\n")
    
    try:
        # Boucle principale
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        logger.info("\n🛑 Arrêt de la Zone 1...")
        
        for classroom in classrooms:
            classroom.stop()
        
        logger.info("✅ Zone 1 arrêtée proprement")


if __name__ == "__main__":
    main()