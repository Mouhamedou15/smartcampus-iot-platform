from datetime import datetime
from common.logger import setup_logger

logger = setup_logger("Scenarios")

class TimeScenario:
    """
    Définition d'un scénario temporel avec paramètres pour chaque zone
    """
    
    def __init__(self, name, time_range, description, zone1_params, zone2_params, zone3_params):
        """
        Initialise un scénario temporel
        
        Args:
            name (str): Nom du scénario
            time_range (tuple): Plage horaire (heure_début, heure_fin)
            description (str): Description du scénario
            zone1_params (dict): Paramètres pour Zone 1 (Salles)
            zone2_params (dict): Paramètres pour Zone 2 (Bibliothèque)
            zone3_params (dict): Paramètres pour Zone 3 (Parking)
        """
        self.name = name
        self.time_range = time_range
        self.description = description
        self.zone1_params = zone1_params
        self.zone2_params = zone2_params
        self.zone3_params = zone3_params
    
    def is_active(self):
        """
        Vérifie si le scénario est actif selon l'heure actuelle
        
        Returns:
            bool: True si le scénario est actif
        """
        current_hour = datetime.now().hour
        start_hour, end_hour = self.time_range
        
        # Gérer le cas où la plage traverse minuit (ex: 18h-8h)
        if start_hour <= end_hour:
            return start_hour <= current_hour < end_hour
        else:
            return current_hour >= start_hour or current_hour < end_hour
    
    def __str__(self):
        return f"{self.name} ({self.time_range[0]}h-{self.time_range[1]}h): {self.description}"


# ========================================
# DÉFINITION DES 4 SCÉNARIOS
# ========================================

# SCÉNARIO A : Matinée Cours (8h-12h)
SCENARIO_MORNING_CLASSES = TimeScenario(
    name="Matinée Cours",
    time_range=(8, 12),
    description="Forte occupation salles, bibliothèque calme, parking presque plein",
    zone1_params={
        "occupation_min": 35,
        "occupation_max": 45,
        "occupation_rate": 0.80  # 80% de la capacité
    },
    zone2_params={
        "occupation_min": 15,
        "occupation_max": 25,
        "occupation_rate": 0.35,  # 35% des places
        "rfid_frequency": 45  # Événement RFID toutes les 45s
    },
    zone3_params={
        "occupation_rate": 0.85,  # 85% places occupées
        "camera_frequency": 40  # Détection toutes les 40s
    }
)

# SCÉNARIO B : Pause Déjeuner (12h-14h)
SCENARIO_LUNCH_BREAK = TimeScenario(
    name="Pause Déjeuner",
    time_range=(12, 14),
    description="Salles vides, bibliothèque bondée, rotation parking",
    zone1_params={
        "occupation_min": 5,
        "occupation_max": 15,
        "occupation_rate": 0.15  # 15% de la capacité
    },
    zone2_params={
        "occupation_min": 45,
        "occupation_max": 55,
        "occupation_rate": 0.85,  # 85% des places (pic)
        "rfid_frequency": 20  # Événements fréquents
    },
    zone3_params={
        "occupation_rate": 0.70,  # 70% (rotation importante)
        "camera_frequency": 15  # Détections fréquentes
    }
)

# SCÉNARIO C : Après-midi (14h-18h)
SCENARIO_AFTERNOON = TimeScenario(
    name="Après-midi",
    time_range=(14, 18),
    description="Occupation moyenne partout",
    zone1_params={
        "occupation_min": 25,
        "occupation_max": 35,
        "occupation_rate": 0.60  # 60% de la capacité
    },
    zone2_params={
        "occupation_min": 30,
        "occupation_max": 40,
        "occupation_rate": 0.60,  # 60% des places
        "rfid_frequency": 35  # Fréquence modérée
    },
    zone3_params={
        "occupation_rate": 0.65,  # 65% places occupées
        "camera_frequency": 30  # Fréquence modérée
    }
)

# SCÉNARIO D : Soirée/Nuit (18h-8h)
SCENARIO_EVENING_NIGHT = TimeScenario(
    name="Soirée/Nuit",
    time_range=(18, 8),  # Traverse minuit
    description="Presque vide partout, quelques étudiants tardifs",
    zone1_params={
        "occupation_min": 0,
        "occupation_max": 5,
        "occupation_rate": 0.05  # 5% de la capacité
    },
    zone2_params={
        "occupation_min": 5,
        "occupation_max": 15,
        "occupation_rate": 0.20,  # 20% des places (étudiants tardifs)
        "rfid_frequency": 60  # Événements rares
    },
    zone3_params={
        "occupation_rate": 0.15,  # 15% places occupées
        "camera_frequency": 60  # Détections rares
    }
)

# Liste de tous les scénarios (ordre de cycle)
ALL_SCENARIOS = [
    SCENARIO_MORNING_CLASSES,
    SCENARIO_LUNCH_BREAK,
    SCENARIO_AFTERNOON,
    SCENARIO_EVENING_NIGHT
]

# Dictionnaire de lookup par clé (pour contrôle MQTT depuis Node-RED)
SCENARIOS_BY_KEY = {
    "morning": SCENARIO_MORNING_CLASSES,
    "lunch": SCENARIO_LUNCH_BREAK,
    "afternoon": SCENARIO_AFTERNOON,
    "night": SCENARIO_EVENING_NIGHT,
}


def get_scenario_by_key(key):
    """
    Retourne un scénario par sa clé
    
    Args:
        key (str): Clé du scénario (morning, lunch, afternoon, night)
    
    Returns:
        TimeScenario ou None
    """
    return SCENARIOS_BY_KEY.get(key.lower() if key else '')


def get_current_scenario():
    """
    Retourne le scénario actif selon l'heure actuelle
    
    Returns:
        TimeScenario: Scénario actif
    """
    for scenario in ALL_SCENARIOS:
        if scenario.is_active():
            return scenario
    
    # Par défaut, retourner le scénario nuit (ne devrait jamais arriver)
    return SCENARIO_EVENING_NIGHT


# Test standalone
if __name__ == "__main__":
    current = get_current_scenario()
    logger.info(f"🕐 Scénario actuel: {current}")
    logger.info(f"📊 Zone 1 - Occupation: {current.zone1_params['occupation_rate']*100}%")
    logger.info(f"📊 Zone 2 - Occupation: {current.zone2_params['occupation_rate']*100}%")
    logger.info(f"📊 Zone 3 - Occupation: {current.zone3_params['occupation_rate']*100}%")