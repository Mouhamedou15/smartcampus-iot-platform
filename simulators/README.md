# SmartCampus IoT Simulators 🏫🚗📚

Simulateurs IoT pour plateforme de gestion universitaire intelligente.

## 📋 Vue d'ensemble

Ce projet simule un campus intelligent avec 3 zones principales :

- **🏫 Zone 1 - Salles de Cours** : 5 salles avec capteurs (CO₂, occupation, luminosité) et actionneurs (ventilation, lumières)
- **📚 Zone 2 - Bibliothèque** : Capteurs d'occupation, bruit, lecteur RFID
- **🚗 Zone 3 - Parking** : 30 places, caméra détection véhicules, barrière automatique

**Total : ~50 dispositifs IoT simulés**

## 🛠️ Prérequis

- Python 3.8+
- Broker MQTT (Mosquitto)
- Backend Spring Boot SmartCampus

## 📦 Installation
```bash
# Cloner le projet
cd iot-simulators

# Créer environnement virtuel
python -m venv venv

# Activer l'environnement
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Installer dépendances
pip install -r requirements.txt
```

## ⚙️ Configuration

1. Copiez `.env.example` vers `.env`
2. Modifiez `config.json` selon vos besoins
3. Vérifiez la configuration MQTT
```json
{
  "mqtt": {
    "broker": "localhost",
    "port": 1883
  }
}
```

## 🚀 Utilisation

### Lancer tous les simulateurs
```bash
python main.py
```

### Lancer une zone spécifique
```bash
# Zone 1 - Salles
python -m zone1_classroom.run_zone1

# Zone 2 - Bibliothèque
python -m zone2_library.run_zone2

# Zone 3 - Parking
python -m zone3_parking.run_zone3
```

### Tester un composant individuel
```bash
# Exemple : Capteur CO2
python -m zone1_classroom.co2_sensor
```

## 📊 Scénarios Temporels

Le système applique automatiquement des scénarios selon l'heure :

| Scénario | Horaire | Description |
|----------|---------|-------------|
| **Matinée Cours** | 8h-12h | Forte occupation salles, parking plein |
| **Pause Déjeuner** | 12h-14h | Salles vides, bibliothèque bondée |
| **Après-midi** | 14h-18h | Occupation moyenne partout |
| **Soirée/Nuit** | 18h-8h | Presque vide, étudiants tardifs |

## 🏗️ Architecture
```
iot-simulators/
├── common/              # Infrastructure commune
│   ├── mqtt_client.py   # Client MQTT réutilisable
│   ├── base_sensor.py   # Classe de base capteurs
│   ├── base_actuator.py # Classe de base actionneurs
│   └── ...
├── zone1_classroom/     # Zone 1 - Salles
├── zone2_library/       # Zone 2 - Bibliothèque
├── zone3_parking/       # Zone 3 - Parking
├── scenarios/           # Scénarios temporels
└── main.py             # Point d'entrée principal
```

## 📡 Topics MQTT

### Zone 1 - Salles
- `campus/zone1/classroom/{room_id}/{sensor_type}`
- `campus/zone1/classroom/{room_id}/ventilation/command`
- `campus/zone1/classroom/{room_id}/lights/command`

### Zone 2 - Bibliothèque
- `campus/zone2/library/occupation`
- `campus/zone2/library/noise`
- `campus/zone2/library/rfid/events`

### Zone 3 - Parking
- `campus/zone3/parking/spot{XX}`
- `campus/zone3/parking/camera/detection`
- `campus/zone3/parking/barrier/command`

## 🧪 Tests
```bash
# Tester infrastructure
python test_infrastructure.py

# Tester scénarios
python -m scenarios.time_scenarios

# Tester corrélations
python -m scenarios.correlations
```

## 🔧 Développement

### Ajouter un nouveau capteur

1. Hériter de `BaseSensor`
2. Implémenter `read_value()` et `get_publish_topic()`
3. Enregistrer dans le simulateur de zone

### Ajouter un nouveau scénario

Modifier `scenarios/time_scenarios.py` :
```python
SCENARIO_CUSTOM = TimeScenario(
    name="Mon Scénario",
    time_range=(X, Y),
    description="...",
    zone1_params={...},
    zone2_params={...},
    zone3_params={...}
)
```

## 📝 Licence

Projet académique - Master 2I2S

## 👨‍💻 Auteur

Mouhamedou - Projet IoT SmartCampus