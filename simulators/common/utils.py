import random
import string
from datetime import datetime

def generate_device_id(prefix, zone, location):
    """
    Génère un ID unique pour un dispositif
    
    Args:
        prefix (str): Préfixe (CO2, OCCUPATION, LIGHT, etc.)
        zone (str): Zone (zone1, zone2, zone3)
        location (str): Localisation (A101, Library, Parking, etc.)
    
    Returns:
        str: Device ID unique
    
    Example:
        generate_device_id("CO2", "zone1", "A101")
        # Retourne: "CO2_A101"
    """
    return f"{prefix}_{location}".upper()

def generate_random_value(min_val, max_val, decimals=1):
    """
    Génère une valeur aléatoire dans une plage
    
    Args:
        min_val (float): Valeur minimale
        max_val (float): Valeur maximale
        decimals (int): Nombre de décimales
    
    Returns:
        float: Valeur aléatoire arrondie
    """
    value = random.uniform(min_val, max_val)
    return round(value, decimals)

def generate_realistic_value(current_value, target_value, step=5, noise=2):
    """
    Génère une valeur réaliste avec transition progressive
    Utile pour simuler des changements graduels (occupation, CO2, etc.)
    
    Args:
        current_value (float): Valeur actuelle
        target_value (float): Valeur cible
        step (float): Pas de changement maximum
        noise (float): Bruit aléatoire à ajouter
    
    Returns:
        float: Nouvelle valeur
    """
    # Calculer la direction
    if current_value < target_value:
        change = min(step, target_value - current_value)
    elif current_value > target_value:
        change = max(-step, target_value - current_value)
    else:
        change = 0
    
    # Ajouter du bruit
    change += random.uniform(-noise, noise)
    
    new_value = current_value + change
    return round(new_value, 1)

def correlate_co2_with_occupation(occupation, max_capacity):
    """
    Calcule le niveau de CO2 corrélé à l'occupation
    
    Args:
        occupation (int): Nombre de personnes présentes
        max_capacity (int): Capacité maximale
    
    Returns:
        float: Niveau de CO2 en ppm
    
    Logic:
        - 0 personnes → 400 ppm (niveau extérieur)
        - Pleine capacité → 1800 ppm
        - Corrélation linéaire avec un peu de bruit
    """
    if occupation == 0:
        return generate_random_value(400, 450)
    
    # Niveau de base + augmentation proportionnelle
    base_co2 = 400
    max_co2 = 1800
    
    occupation_ratio = occupation / max_capacity
    co2_level = base_co2 + (max_co2 - base_co2) * occupation_ratio
    
    # Ajouter du bruit (±50 ppm)
    co2_level += random.uniform(-50, 50)
    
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
        - Peu de personnes → 30-40 dB (silence)
        - Beaucoup de personnes → 60-75 dB (conversations)
    """
    if occupation == 0:
        return generate_random_value(30, 35)
    
    base_noise = 30
    max_noise = 75
    
    occupation_ratio = occupation / max_occupation
    noise_level = base_noise + (max_noise - base_noise) * occupation_ratio
    
    # Ajouter du bruit
    noise_level += random.uniform(-5, 5)
    
    return round(noise_level, 1)

def generate_license_plate():
    """
    Génère une plaque d'immatriculation réaliste
    
    Returns:
        str: Plaque (format: ABC-1234)
    """
    letters = ''.join(random.choices(string.ascii_uppercase, k=3))
    numbers = ''.join(random.choices(string.digits, k=4))
    return f"{letters}-{numbers}"

def generate_badge_id():
    """
    Génère un ID de badge RFID
    
    Returns:
        str: Badge ID (format: STU-XXXX)
    """
    numbers = ''.join(random.choices(string.digits, k=4))
    return f"STU-{numbers}"

def get_timestamp_iso():
    """
    Retourne le timestamp actuel au format ISO 8601
    
    Returns:
        str: Timestamp
    """
    return datetime.now().isoformat()

def clamp(value, min_val, max_val):
    """
    Limite une valeur entre min et max
    
    Args:
        value: Valeur à limiter
        min_val: Valeur minimale
        max_val: Valeur maximale
    
    Returns:
        Valeur limitée
    """
    return max(min_val, min(value, max_val))