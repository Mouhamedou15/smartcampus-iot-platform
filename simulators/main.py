"""
SmartCampus IoT Simulators - Script Principal
Lance tous les simulateurs des 3 zones avec scénarios temporels

Modes de simulation :
  - auto   : les scénarios défilent automatiquement (cycle de ~8 min)
  - manual : contrôle via MQTT depuis Node-RED

Commandes MQTT (topic: campus/simulation/control) :
  {"action": "set_scenario", "scenario": "morning|lunch|afternoon|night"}
  {"action": "set_mode", "mode": "auto|manual"}
  {"action": "set_zone1_occupation", "value": 35}
  {"action": "set_zone2_occupation", "value": 40}
  {"action": "set_parking_rate", "value": 0.85}
  {"action": "get_status"}
"""

import time
import signal
import sys
import io
from datetime import datetime
from common.logger import setup_logger
from common.config import config

# Configurer stdout pour UTF-8 sur Windows
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

# Import des zones
from zone1_classroom.classroom_simulator import ClassroomSimulator
from zone2_library.seat_occupation_sensor import SeatOccupationSensor
from zone2_library.noise_sensor import NoiseSensor
from zone2_library.rfid_reader import RFIDReader
from zone3_parking.parking_spots_manager import ParkingSpotsManager
from zone3_parking.camera_simulator import CameraSimulator
from zone3_parking.barrier_actuator import BarrierActuator

# Import gestionnaire scénarios
from scenarios.scenario_manager import ScenarioManager

logger = setup_logger("SmartCampus")

class SmartCampusSimulator:
    """
    Orchestrateur principal de tous les simulateurs SmartCampus
    Chaque zone est indépendante : une erreur dans une zone n'affecte pas les autres
    """
    
    def __init__(self):
        """
        Initialise le simulateur SmartCampus complet
        """
        self.logger = logger
        
        # Composants Zone 1
        self.zone1_classrooms = []
        
        # Composants Zone 2
        self.zone2_occupation = None
        self.zone2_noise = None
        self.zone2_rfid = None
        
        # Composants Zone 3
        self.zone3_parking = None
        self.zone3_camera = None
        self.zone3_barrier = None
        
        # Gestionnaire de scénarios
        self.scenario_manager = None
        
        self.running = False
    
    def initialize_zone1(self):
        """
        Initialise la Zone 1 - Salles de Cours
        """
        self.logger.info("=" * 70)
        self.logger.info("🏫 INITIALISATION ZONE 1 - SALLES DE COURS")
        self.logger.info("=" * 70)
        
        rooms = config.classrooms['rooms']
        max_capacity = config.classrooms['max_capacity']
        
        self.logger.info(f"📚 Création de {len(rooms)} salles : {', '.join(rooms)}")
        
        for room_id in rooms:
            classroom = ClassroomSimulator(room_id, max_capacity)
            self.zone1_classrooms.append(classroom)
            self.logger.info(f"   ✅ Salle {room_id} créée (capacité: {max_capacity})")
        
        self.logger.info(f"✅ Zone 1 initialisée - {len(self.zone1_classrooms)} salles prêtes\n")
    
    def initialize_zone2(self):
        """
        Initialise la Zone 2 - Bibliothèque
        """
        self.logger.info("=" * 70)
        self.logger.info("📚 INITIALISATION ZONE 2 - BIBLIOTHÈQUE")
        self.logger.info("=" * 70)
        
        total_seats = config.library['total_seats']
        authorized_badges = len(config.library['authorized_badges'])
        
        self.logger.info(f"📖 Places totales: {total_seats}")
        self.logger.info(f"🎫 Badges autorisés: {authorized_badges}")
        
        # Créer les capteurs
        self.zone2_occupation = SeatOccupationSensor(total_seats=total_seats)
        self.logger.info("   ✅ Capteur occupation créé")
        
        self.zone2_noise = NoiseSensor(self.zone2_occupation, max_occupation=total_seats)
        self.logger.info("   ✅ Capteur bruit créé")
        
        self.zone2_rfid = RFIDReader(self.zone2_occupation)
        self.logger.info("   ✅ Lecteur RFID créé")
        
        self.logger.info(f"✅ Zone 2 initialisée - Bibliothèque prête\n")
    
    def initialize_zone3(self):
        """
        Initialise la Zone 3 - Parking
        """
        self.logger.info("=" * 70)
        self.logger.info("🚗 INITIALISATION ZONE 3 - PARKING")
        self.logger.info("=" * 70)
        
        total_spots = config.parking['total_spots']
        authorized_plates = len(config.parking['authorized_plates'])
        
        self.logger.info(f"🅿️ Places totales: {total_spots}")
        self.logger.info(f"🚙 Plaques autorisées: {authorized_plates}")
        
        # Créer les composants
        self.zone3_parking = ParkingSpotsManager(total_spots=total_spots)
        self.logger.info("   ✅ Gestionnaire places créé")
        
        self.zone3_camera = CameraSimulator(self.zone3_parking)
        self.logger.info("   ✅ Caméra créée")
        
        self.zone3_barrier = BarrierActuator()
        self.logger.info("   ✅ Barrière créée")
        
        self.logger.info(f"✅ Zone 3 initialisée - Parking prêt\n")
    
    def initialize_scenarios(self):
        """
        Initialise le gestionnaire de scénarios
        """
        self.logger.info("=" * 70)
        self.logger.info("🕐 INITIALISATION GESTIONNAIRE SCÉNARIOS")
        self.logger.info("=" * 70)
        
        self.scenario_manager = ScenarioManager(
            zone1_classrooms=self.zone1_classrooms,
            zone2_occupation=self.zone2_occupation,
            zone3_parking=self.zone3_parking
        )
        
        self.logger.info(f"   📋 Mode : {self.scenario_manager.mode}")
        self.logger.info(f"   ⏱️  Cycle : {self.scenario_manager.cycle_duration}s par scénario")
        self.logger.info("✅ Gestionnaire de scénarios initialisé\n")
    
    def start_all_zones(self):
        """
        Démarre tous les simulateurs de toutes les zones
        Chaque zone est isolée : une erreur n'affecte pas les autres
        """
        self.logger.info("=" * 70)
        self.logger.info("🚀 DÉMARRAGE DE TOUS LES SIMULATEURS")
        self.logger.info("=" * 70)
        
        self.running = True
        
        # ──────────────────────────────────────────
        # Démarrer Zone 1 (isolée)
        # ──────────────────────────────────────────
        try:
            self.logger.info("\n📚 Démarrage Zone 1 - Salles de Cours...")
            for classroom in self.zone1_classrooms:
                classroom.start()
                time.sleep(1)
            self.logger.info("✅ Zone 1 démarrée")
        except Exception as e:
            self.logger.error(f"❌ Erreur démarrage Zone 1 : {e}")
            self.logger.error("   Les autres zones continuent normalement")
        
        # ──────────────────────────────────────────
        # Démarrer Zone 2 (isolée)
        # ──────────────────────────────────────────
        try:
            self.logger.info("\n📖 Démarrage Zone 2 - Bibliothèque...")
            if self.zone2_occupation:
                self.zone2_occupation.start()
                time.sleep(1)
            if self.zone2_noise:
                self.zone2_noise.start()
                time.sleep(1)
            if self.zone2_rfid:
                self.zone2_rfid.start()  # ✅ Non-bloquant maintenant (thread dédié)
                time.sleep(1)
            self.logger.info("✅ Zone 2 démarrée")
        except Exception as e:
            self.logger.error(f"❌ Erreur démarrage Zone 2 : {e}")
            self.logger.error("   Les autres zones continuent normalement")
        
        # ──────────────────────────────────────────
        # Démarrer Zone 3 (isolée)
        # ──────────────────────────────────────────
        try:
            self.logger.info("\n🚗 Démarrage Zone 3 - Parking...")
            if self.zone3_parking:
                self.zone3_parking.set_initial_occupation(0.5)
                self.zone3_parking.start()
                time.sleep(3)
            if self.zone3_camera:
                self.zone3_camera.start()
                time.sleep(1)
            if self.zone3_barrier:
                self.zone3_barrier.start()
                time.sleep(1)
            self.logger.info("✅ Zone 3 démarrée")
        except Exception as e:
            self.logger.error(f"❌ Erreur démarrage Zone 3 : {e}")
            self.logger.error("   Les autres zones continuent normalement")
        
        # ──────────────────────────────────────────
        # Démarrer gestionnaire scénarios
        # ──────────────────────────────────────────
        try:
            self.logger.info("\n🕐 Démarrage gestionnaire de scénarios...")
            if self.scenario_manager:
                self.scenario_manager.start()
            self.logger.info("✅ Gestionnaire de scénarios démarré")
        except Exception as e:
            self.logger.error(f"❌ Erreur démarrage scénarios : {e}")
    
    def display_status(self):
        """
        Affiche le statut global du système
        """
        self.logger.info("\n" + "=" * 70)
        self.logger.info("📊 STATUT SMARTCAMPUS IoT")
        self.logger.info("=" * 70)
        
        # Zone 1
        total_zone1_devices = len(self.zone1_classrooms) * 5  # 3 capteurs + 2 actionneurs
        self.logger.info(f"🏫 Zone 1 - Salles: {len(self.zone1_classrooms)} salles, {total_zone1_devices} dispositifs")
        
        # Zone 2
        total_zone2_devices = 3  # occupation + bruit + RFID
        self.logger.info(f"📚 Zone 2 - Bibliothèque: {total_zone2_devices} dispositifs")
        if self.zone2_occupation:
            available = self.zone2_occupation.total_seats - self.zone2_occupation.current_value
            self.logger.info(f"   📊 Places disponibles: {available}/{self.zone2_occupation.total_seats}")
        
        # Zone 3
        total_zone3_devices = 0
        if self.zone3_parking:
            total_zone3_devices = self.zone3_parking.total_spots + 2  # places + caméra + barrière
            available_spots = self.zone3_parking.get_available_spots()
            total_spots = self.zone3_parking.total_spots
            self.logger.info(f"🚗 Zone 3 - Parking: {total_zone3_devices} dispositifs")
            self.logger.info(f"   📊 Places disponibles: {available_spots}/{total_spots} ({(available_spots/total_spots)*100:.1f}%)")
        
        # Total
        total_devices = total_zone1_devices + total_zone2_devices + total_zone3_devices
        self.logger.info(f"\n✨ TOTAL: ~{total_devices} dispositifs IoT simulés")
        
        # Mode et scénario actuel
        if self.scenario_manager:
            self.logger.info(f"\n⚙️  Mode simulation : {self.scenario_manager.mode.upper()}")
            if self.scenario_manager.current_scenario:
                scenario = self.scenario_manager.current_scenario
                self.logger.info(f"🕐 Scénario actuel : {scenario.name}")
                self.logger.info(f"   ⏰ Plage horaire simulée : {scenario.time_range[0]}h-{scenario.time_range[1]}h")
                self.logger.info(f"   📝 {scenario.description}")
            if self.scenario_manager.mode == "auto":
                self.logger.info(f"   🔄 Prochain changement dans ~{self.scenario_manager.cycle_duration}s")
        
        self.logger.info(f"\n📡 Contrôle MQTT : {config.simulation.get('control_topic', 'campus/simulation/control')}")
        self.logger.info("💡 Appuyez sur Ctrl+C pour arrêter")
        self.logger.info("=" * 70 + "\n")
    
    def stop_all_zones(self):
        """
        Arrête tous les simulateurs proprement
        """
        self.logger.info("\n" + "=" * 70)
        self.logger.info("🛑 ARRÊT DE TOUS LES SIMULATEURS")
        self.logger.info("=" * 70)
        
        self.running = False
        
        # Arrêter gestionnaire scénarios
        try:
            if self.scenario_manager:
                self.scenario_manager.stop()
                self.logger.info("✅ Gestionnaire de scénarios arrêté")
        except Exception as e:
            self.logger.error(f"❌ Erreur arrêt scénarios : {e}")
        
        # Arrêter Zone 1
        try:
            self.logger.info("\n📚 Arrêt Zone 1...")
            for classroom in self.zone1_classrooms:
                classroom.stop()
            self.logger.info("✅ Zone 1 arrêtée")
        except Exception as e:
            self.logger.error(f"❌ Erreur arrêt Zone 1 : {e}")
        
        # Arrêter Zone 2
        try:
            self.logger.info("\n📖 Arrêt Zone 2...")
            if self.zone2_occupation:
                self.zone2_occupation.stop()
            if self.zone2_noise:
                self.zone2_noise.stop()
            if self.zone2_rfid:
                self.zone2_rfid.stop()
            self.logger.info("✅ Zone 2 arrêtée")
        except Exception as e:
            self.logger.error(f"❌ Erreur arrêt Zone 2 : {e}")
        
        # Arrêter Zone 3
        try:
            self.logger.info("\n🚗 Arrêt Zone 3...")
            if self.zone3_parking:
                self.zone3_parking.stop()
            if self.zone3_camera:
                self.zone3_camera.stop()
            if self.zone3_barrier:
                self.zone3_barrier.stop()
            self.logger.info("✅ Zone 3 arrêtée")
        except Exception as e:
            self.logger.error(f"❌ Erreur arrêt Zone 3 : {e}")
        
        self.logger.info("\n✅ SmartCampus IoT arrêté proprement")
        self.logger.info("=" * 70 + "\n")
    
    def run(self):
        """
        Lance le système complet SmartCampus IoT
        """
        # Afficher bannière
        self.print_banner()
        
        # Initialiser toutes les zones
        self.initialize_zone1()
        self.initialize_zone2()
        self.initialize_zone3()
        self.initialize_scenarios()
        
        # Démarrer tout
        self.start_all_zones()
        
        # Afficher statut
        time.sleep(3)  # Laisser le temps de démarrer
        self.display_status()
        
        try:
            # Boucle principale - afficher stats périodiquement
            while self.running:
                time.sleep(60)  # Toutes les minutes (plus fréquent pour les tests)
                
                if self.running:
                    self.display_status()
                
        except KeyboardInterrupt:
            self.logger.info("\n⚠️ Interruption détectée (Ctrl+C)...")
        finally:
            self.stop_all_zones()
    
    def print_banner(self):
        """
        Affiche la bannière de démarrage
        """
        banner = """
╔══════════════════════════════════════════════════════════════════════╗
║                                                                      ║
║              ███████╗███╗   ███╗ █████╗ ██████╗ ████████╗          ║
║              ██╔════╝████╗ ████║██╔══██╗██╔══██╗╚══██╔══╝          ║
║              ███████╗██╔████╔██║███████║██████╔╝   ██║             ║
║              ╚════██║██║╚██╔╝██║██╔══██║██╔══██╗   ██║             ║
║              ███████║██║ ╚═╝ ██║██║  ██║██║  ██║   ██║             ║
║              ╚══════╝╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝             ║
║                                                                      ║
║                      CAMPUS IoT SIMULATOR                            ║
║                    Plateforme IoT Universitaire                      ║
║                                                                      ║
║  🏫 Zone 1: Salles de Cours (5 salles, 15 capteurs, 10 actionneurs)║
║  📚 Zone 2: Bibliothèque (Occupation, Bruit, RFID)                  ║
║  🚗 Zone 3: Parking (30 places, Caméra, Barrière)                   ║
║  🕐 Scénarios: Auto-cycle ou Contrôle MQTT (Node-RED)               ║
║                                                                      ║
╚══════════════════════════════════════════════════════════════════════╝
        """
        print(banner)
        self.logger.info(f"📅 Date: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}")
        self.logger.info(f"🔧 Version: 2.0.0")
        self.logger.info(f"⚙️  Mode: {config.simulation_mode.upper()}")
        self.logger.info(f"📡 Contrôle: {config.simulation.get('control_topic', 'campus/simulation/control')}")
        self.logger.info(f"👨‍💻 Projet: SmartCampus IoT Platform\n")


def signal_handler(sig, frame):
    """
    Gestionnaire de signal pour arrêt propre
    """
    print("\n⚠️ Signal d'arrêt reçu...")
    sys.exit(0)


def main():
    """
    Point d'entrée principal
    """
    # Configurer gestionnaire de signal
    signal.signal(signal.SIGINT, signal_handler)
    
    # Créer et lancer le simulateur
    simulator = SmartCampusSimulator()
    simulator.run()


if __name__ == "__main__":
    main()
