import logging
import sys
from datetime import datetime
import io

def setup_logger(name, level=logging.INFO):
    """
    Configure et retourne un logger avec un format standardisé
    
    Args:
        name (str): Nom du logger (généralement __name__)
        level: Niveau de log (DEBUG, INFO, WARNING, ERROR)
    
    Returns:
        logging.Logger: Logger configuré
    """
    logger = logging.getLogger(name)
    logger.setLevel(level)
    
    # Éviter les duplications si le logger existe déjà
    if logger.handlers:
        return logger
    
    # Handler pour la console avec encodage UTF-8
    # Crée un wrapper UTF-8 pour stdout pour supporter les emojis
    stream = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    console_handler = logging.StreamHandler(stream)
    console_handler.setLevel(level)
    
    # Format des logs
    formatter = logging.Formatter(
        '%(asctime)s - [%(levelname)s] - %(name)s - %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    console_handler.setFormatter(formatter)
    
    logger.addHandler(console_handler)
    
    return logger

def get_timestamp():
    """
    Retourne le timestamp actuel au format ISO 8601
    
    Returns:
        str: Timestamp formaté
    """
    return datetime.now().isoformat()