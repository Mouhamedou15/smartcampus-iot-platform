import random
from common.logger import setup_logger

logger = setup_logger("Correlations")

def correlate_co2_with_occupation(occupation, max_capacity):
    """
    Calcule le niveau de CO2 corrélé à l'occupation
    
    Args:
        occupation (int): Nombre de personnes présentes
        max_capacity (int): Capacité maximale
    
    Returns:
        float: Niveau de CO2 en ppm
    
    Logic:
        - 0 personnes → 400-450 ppm (niveau extérieur)
        - Capacité max → 1600-1800 ppm
        - Corrélation linéaire avec bruit
    """
    if occupation == 0:
        return round(random.uniform(400, 450), 1)
    
    # Niveau de base + augmentation proportionnelle
    base_co2 = 400
    max_co2 = 1800
    
    occupation_ratio = occupation / max_capacity
    co2_level = base_co2 + (max_co2 - base_co2) * occupation_ratio
    
    # Ajouter du bruit (±50 ppm)
    co2_level += random.uniform(-50, 50)
    
    # Limiter dans une plage réaliste
    co2_level = max(400, min(2000, co2_level))
    
    return round(co2_level, 1)


def correlate_noise_with_occupation(occupation, max_occupation):
    """
    Calcule le niveau de bruit corrélé à l'occupation
    
    Args:
        occupation (int): Nombre de personnes
        max_occupation (int): Occupation maximale
    
    Returns:
        float: Niveau de bruit en dB
    
    Logic:
        - Peu de personnes → 30-35 dB (silence)
        - Beaucoup de personnes → 65-75 dB (conversations)
    """
    if occupation == 0:
        return round(random.uniform(30, 35), 1)
    
    base_noise = 30
    max_noise = 75
    
    occupation_ratio = occupation / max_occupation
    noise_level = base_noise + (max_noise - base_noise) * occupation_ratio
    
    # Ajouter du bruit
    noise_level += random.uniform(-5, 5)
    
    # Limiter dans une plage réaliste
    noise_level = max(30, min(80, noise_level))
    
    return round(noise_level, 1)


def correlate_light_with_time(hour):
    """
    Calcule la luminosité selon l'heure
    
    Args:
        hour (int): Heure actuelle (0-23)
    
    Returns:
        float: Luminosité en lux
    
    Logic:
        - Jour (8h-18h) → 400-800 lux
        - Aube/Crépuscule (6h-8h, 18h-20h) → 200-400 lux
        - Nuit (20h-6h) → 50-150 lux
    """
    # Jour (8h-18h)
    if 8 <= hour < 18:
        return round(random.uniform(400, 800), 0)
    
    # Aube/Crépuscule (6h-8h, 18h-20h)
    elif (6 <= hour < 8) or (18 <= hour < 20):
        return round(random.uniform(200, 400), 0)
    
    # Nuit (20h-6h)
    else:
        return round(random.uniform(50, 150), 0)


def calculate_occupation_target(scenario_params, max_capacity):
    """
    Calcule une occupation cible basée sur les paramètres du scénario
    
    Args:
        scenario_params (dict): Paramètres du scénario
        max_capacity (int): Capacité maximale
    
    Returns:
        int: Occupation cible
    """
    occupation_min = scenario_params.get('occupation_min', 0)
    occupation_max = scenario_params.get('occupation_max', max_capacity)
    
    # Générer une valeur aléatoire dans la plage
    target = random.randint(occupation_min, occupation_max)
    
    return target


def apply_scenario_to_zone1(scenario, classrooms):
    """
    Applique un scénario à la Zone 1 (Salles)
    
    Args:
        scenario (TimeScenario): Scénario à appliquer
        classrooms (list): Liste des simulateurs de salles
    """
    logger.info(f"📚 Application scénario Zone 1: {scenario.name}")
    
    for classroom in classrooms:
        max_capacity = classroom.occupation_sensor.max_capacity
        target = calculate_occupation_target(scenario.zone1_params, max_capacity)
        
        classroom.set_occupation_target(target)
        logger.debug(f"   Salle {classroom.room_id}: {target} personnes")


def apply_scenario_to_zone2(scenario, occupation_sensor):
    """
    Applique un scénario à la Zone 2 (Bibliothèque)
    
    Args:
        scenario (TimeScenario): Scénario à appliquer
        occupation_sensor: Capteur d'occupation bibliothèque
    """
    logger.info(f"📖 Application scénario Zone 2: {scenario.name}")
    
    max_capacity = occupation_sensor.total_seats
    target = calculate_occupation_target(scenario.zone2_params, max_capacity)
    
    occupation_sensor.set_target_occupation(target)
    logger.debug(f"   Bibliothèque: {target} places occupées")


def apply_scenario_to_zone3(scenario, parking_manager):
    """
    Applique un scénario à la Zone 3 (Parking)
    
    Args:
        scenario (TimeScenario): Scénario à appliquer
        parking_manager: Gestionnaire parking
    """
    logger.info(f"🚗 Application scénario Zone 3: {scenario.name}")
    
    occupation_rate = scenario.zone3_params.get('occupation_rate', 0.5)
    
    parking_manager.set_initial_occupation(occupation_rate)
    logger.debug(f"   Parking: {occupation_rate*100}% occupé")


# Test standalone
if __name__ == "__main__":
    # Test corrélations
    logger.info("Test corrélation CO2-Occupation:")
    for occupation in [0, 10, 25, 40, 50]:
        co2 = correlate_co2_with_occupation(occupation, 50)
        logger.info(f"   {occupation} pers → {co2} ppm")
    
    logger.info("\nTest corrélation Bruit-Occupation:")
    for occupation in [0, 15, 30, 45, 60]:
        noise = correlate_noise_with_occupation(occupation, 60)
        logger.info(f"   {occupation} pers → {noise} dB")
    
    logger.info("\nTest corrélation Luminosité-Heure:")
    for hour in [6, 10, 14, 18, 22]:
        light = correlate_light_with_time(hour)
        logger.info(f"   {hour}h → {light} lux")