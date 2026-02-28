# 🏫 SmartCampus IoT Platform

Plateforme IoT pour la gestion intelligente d'un campus universitaire avec monitoring temps réel et automatisation.

## 📊 Vue d'ensemble

Système IoT distribué pour gérer 3 zones d'un campus :
- **Zone 1** : Salles de cours (CO2, occupation, ventilation, éclairage)
- **Zone 2** : Bibliothèque (occupation, bruit, RFID)
- **Zone 3** : Parking (places disponibles, caméra, barrière automatique)

**60 dispositifs IoT** | **5 services obligatoires** | **Architecture microservices**

## 🎯 Fonctionnalités principales

### ✅ Service 1 : Enregistrement des dispositifs IoT
- Enregistrement automatique via MQTT
- Gestion du cycle de vie (online/offline)
- 60 devices (capteurs + actionneurs)

### ✅ Service 2 : Consultation des données capteurs
- Stockage temps réel dans MongoDB
- Historique complet des mesures
- API REST pour consultation (10+ endpoints)

### ✅ Service 3 : Exécution d'actions sur actionneurs
- Contrôle ventilation automatique (si CO2 > 1500 ppm)
- Gestion éclairage intelligent
- Barrière parking avec reconnaissance plaques

### ✅ Service 4 : Notification d'événements
- Détection automatique seuils dépassés
- Génération événements (co2_alert, parking_full, etc.)
- Déclenchement actions automatiques

### ✅ Service 5 : Système Pub/Sub (Souscriptions)
- Souscriptions personnalisées par utilisateur
- Notifications ciblées par type d'événement
- Filtrage par zone

## 🏗️ Architecture technique
```
┌─────────────────┐
│  Simulateurs    │ 60 devices Python (capteurs + actionneurs)
│     Python      │ Publication MQTT toutes les 10s
└────────┬────────┘
         │ MQTT (QoS 1)
         ↓
┌─────────────────┐
│   Mosquitto     │ Broker MQTT (facteur central)
│     Broker      │ Port 1883 + WebSocket 9001
└────────┬────────┘
         │ MQTT
         ↓
┌─────────────────┐
│     Backend     │ Spring Boot (Java 21)
│   Spring Boot   │ 51+ endpoints REST API
└────────┬────────┘
         │ Sauvegarde
         ↓
┌─────────────────┐
│    MongoDB      │ 5 collections NoSQL
│   (Database)    │ Docker container
└─────────────────┘
         ↑ API REST
┌─────────────────┐
│    Frontend     │ Next.js 16 + React 19
│    Next.js      │ Dashboard temps réel (polling 10s)
└─────────────────┘
```

## 🛠️ Stack Technologique

### Backend
- **Java 21** + **Spring Boot 3.2**
- **Spring Data MongoDB** (accès base de données)
- **Spring Integration MQTT** (communication IoT)
- **Maven** (gestion dépendances)

### Simulateurs
- **Python 3.11**
- **Paho MQTT** (client MQTT)
- **Threading** (parallélisation 60 devices)

### Frontend
- **Next.js 16** + **React 19**
- **TypeScript** (typage statique)
- **Tailwind CSS** (design moderne)

### Infrastructure
- **Mosquitto** (broker MQTT)
- **MongoDB 7.0** (base NoSQL)
- **Docker** (conteneurisation)
- **Node-RED** (dashboard bonus)

## 🚀 Installation & Lancement

### Prérequis
- Java 21
- Python 3.11+
- Node.js 20+
- Docker Desktop

### 1. Cloner le projet
```bash
git clone https://github.com/VOTRE-USERNAME/smartcampus-iot-platform.git
cd smartcampus-iot-platform
```

### 2. Lancer MongoDB + Mosquitto (Docker)
```bash
cd mqtt
docker-compose up -d
```

### 3. Lancer le Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
Backend accessible sur : http://localhost:8080

### 4. Lancer les Simulateurs
```bash
cd simulators
pip install -r requirements.txt
python main.py
```

### 5. Lancer le Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend accessible sur : http://localhost:3000

## 📱 Captures d'écran

### Dashboard Principal
![Dashboard](docs/screenshots/dashboard.png)

### Zone 1 - Salles de Cours
![Zone 1](docs/screenshots/zone1-salles.png)

### Monitoring MQTT
![MQTT Explorer](docs/screenshots/mqtt-explorer.png)

## 📚 Documentation

- **Rapport complet** : [docs/rapport.pdf](docs/rapport.pdf)
- **Présentation** : [docs/presentation.pptx](docs/presentation.pptx)
- **Architecture Backend** : [backend/README.md](backend/README.md)
- **Simulateurs** : [simulators/README.md](simulators/README.md)
- **Frontend** : [frontend/README.md](frontend/README.md)

## 🎓 Projet académique

**Formation** : Master 2I2S (Ingénierie Informatique et Systèmes Intelligents)  
**Année** : 2025-2026  
**Auteur** : Mouhamedou Mohamedou  
 
**Université** : UM5-FS RABAT

## 📄 Licence

Ce projet est réalisé dans le cadre académique. Tous droits réservés.

