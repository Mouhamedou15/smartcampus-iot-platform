"""
ScenarioManager - Gestionnaire de scénarios avec 2 modes :
  - auto   : cycle automatique accéléré à travers tous les scénarios
  - manual  : contrôle via MQTT (depuis Node-RED / frontend)
"""

import time
import json
import threading
from scenarios.time_scenarios import ALL_SCENARIOS, SCENARIOS_BY_KEY, get_scenario_by_key
from scenarios.correlations import (
    apply_scenario_to_zone1,
    apply_scenario_to_zone2,
    apply_scenario_to_zone3
)
from common.mqtt_client import MQTTClient
from common.logger import setup_logger
from common.config import config
from common.utils import get_timestamp_iso

logger = setup_logger("ScenarioManager")


class ScenarioManager:
    """
    Gestionnaire de scénarios temporels avec 2 modes :
    
    Mode AUTO :
        Les 4 scénarios défilent automatiquement en boucle.
        Chaque scénario dure 'cycle_duration' secondes (défaut: 120s).
        Cycle complet ≈ 8 minutes → parfait pour tester.
    
    Mode MANUAL :
        Contrôle total via MQTT. Node-RED envoie des commandes
        sur le topic 'campus/simulation/control' pour changer
        de scénario ou ajuster les paramètres des zones.
    
    Commandes MQTT supportées (topic: campus/simulation/control) :
        {"action": "set_scenario", "scenario": "morning|lunch|afternoon|night"}
        {"action": "set_mode", "mode": "auto|manual"}
        {"action": "set_zone1_occupation", "value": 35}
        {"action": "set_zone2_occupation", "value": 40}
        {"action": "set_parking_rate", "value": 0.85}
        {"action": "get_status"}
    """
    
    def __init__(self, zone1_classrooms=None, zone2_occupation=None, zone3_parking=None):
        """
        Initialise le gestionnaire de scénarios
        
        Args:
            zone1_classrooms (list): Liste des simulateurs Zone 1
            zone2_occupation: Capteur occupation Zone 2
            zone3_parking: Gestionnaire parking Zone 3
        """
        self.zone1_classrooms = zone1_classrooms or []
        self.zone2_occupation = zone2_occupation
        self.zone3_parking = zone3_parking
        
        # Client MQTT dédié au contrôle de simulation
        self.mqtt_client = MQTTClient.get_shared("simulation")
        
        # État
        self.current_scenario = None
        self.current_scenario_index = 0
        self.running = False
        
        # Configuration
        self.mode = config.simulation_mode          # "auto" ou "manual"
        self.cycle_duration = config.simulation_cycle_duration  # secondes par scénario
        self.control_topic = config.simulation.get('control_topic', 'campus/simulation/control')
        self.status_topic = config.simulation.get('status_topic', 'campus/simulation/status')
        
        self._thread = None
    
    # ──────────────────────────────────────────────
    # MQTT CONTROL (pour Node-RED)
    # ──────────────────────────────────────────────
    
    def _setup_mqtt_control(self):
        """Configure l'écoute MQTT pour les commandes de contrôle"""
        try:
            if not self.mqtt_client.connected:
                if not self.mqtt_client.connect():
                    logger.error("❌ Impossible de connecter le client MQTT de contrôle")
                    return False
            
            self.mqtt_client.subscribe(self.control_topic, self._handle_control)
            logger.info(f"📡 Écoute des commandes sur : {self.control_topic}")
            return True
        except Exception as e:
            logger.error(f"❌ Erreur setup MQTT contrôle : {e}")
            return False
    
    def _handle_control(self, topic, payload):
        """
        Traite les commandes MQTT reçues depuis Node-RED
        
        Args:
            topic (str): Topic MQTT
            payload (str): Payload JSON
        """
        try:
            command = json.loads(payload)
            action = command.get('action', '')
            
            logger.info(f"📩 Commande reçue : {action}")
            
            if action == "set_scenario":
                scenario_key = command.get('scenario', '')
                scenario = get_scenario_by_key(scenario_key)
                if scenario:
                    self.mode = "manual"
                    self._apply_scenario(scenario)
                    logger.info(f"✅ Scénario changé → {scenario.name} (mode manual)")
                else:
                    available = list(SCENARIOS_BY_KEY.keys())
                    logger.warning(f"⚠️ Scénario inconnu : '{scenario_key}'. Disponibles : {available}")
            
            elif action == "set_mode":
                new_mode = command.get('mode', 'auto')
                if new_mode in ('auto', 'manual'):
                    old_mode = self.mode
                    self.mode = new_mode
                    logger.info(f"✅ Mode changé : {old_mode} → {self.mode}")
                else:
                    logger.warning(f"⚠️ Mode inconnu : '{new_mode}'. Utilisez 'auto' ou 'manual'")
            
            elif action == "set_zone1_occupation":
                value = int(command.get('value', 0))
                self.mode = "manual"
                for classroom in self.zone1_classrooms:
                    classroom.set_occupation_target(value)
                logger.info(f"✅ Zone 1 occupation → {value} personnes")
            
            elif action == "set_zone2_occupation":
                value = int(command.get('value', 0))
                self.mode = "manual"
                if self.zone2_occupation:
                    self.zone2_occupation.set_target_occupation(value)
                logger.info(f"✅ Zone 2 occupation → {value} places")
            
            elif action == "set_parking_rate":
                value = float(command.get('value', 0.5))
                self.mode = "manual"
                if self.zone3_parking:
                    self.zone3_parking.set_initial_occupation(value)
                logger.info(f"✅ Parking occupation → {value*100:.0f}%")
            
            elif action == "get_status":
                logger.info("📊 Status demandé")
            
            else:
                logger.warning(f"⚠️ Action inconnue : '{action}'")
            
            # Toujours publier le statut après une commande
            self._publish_status()
            
        except json.JSONDecodeError:
            logger.error(f"❌ Payload JSON invalide : {payload}")
        except Exception as e:
            logger.error(f"❌ Erreur traitement commande : {e}")
    
    # ──────────────────────────────────────────────
    # APPLICATION DES SCÉNARIOS
    # ──────────────────────────────────────────────
    
    def _apply_scenario(self, scenario):
        """
        Applique un scénario à toutes les zones (avec isolation des erreurs)
        
        Args:
            scenario (TimeScenario): Scénario à appliquer
        """
        self.current_scenario = scenario
        
        logger.info("=" * 60)
        logger.info(f"🔄 APPLICATION SCÉNARIO : {scenario.name}")
        logger.info(f"   📝 {scenario.description}")
        logger.info(f"   ⏰ Heure simulée : {scenario.time_range[0]}h - {scenario.time_range[1]}h")
        logger.info("=" * 60)
        
        # Zone 1 - Salles de cours (isolée)
        try:
            if self.zone1_classrooms:
                apply_scenario_to_zone1(scenario, self.zone1_classrooms)
                logger.info(f"   ✅ Zone 1 : occupation → {scenario.zone1_params['occupation_rate']*100:.0f}%")
        except Exception as e:
            logger.error(f"   ❌ Erreur Zone 1 : {e}")
        
        # Zone 2 - Bibliothèque (isolée)
        try:
            if self.zone2_occupation:
                apply_scenario_to_zone2(scenario, self.zone2_occupation)
                logger.info(f"   ✅ Zone 2 : occupation → {scenario.zone2_params['occupation_rate']*100:.0f}%")
        except Exception as e:
            logger.error(f"   ❌ Erreur Zone 2 : {e}")
        
        # Zone 3 - Parking (isolée)
        try:
            if self.zone3_parking:
                apply_scenario_to_zone3(scenario, self.zone3_parking)
                logger.info(f"   ✅ Zone 3 : occupation → {scenario.zone3_params['occupation_rate']*100:.0f}%")
        except Exception as e:
            logger.error(f"   ❌ Erreur Zone 3 : {e}")
        
        logger.info(f"✅ Scénario '{scenario.name}' appliqué\n")
    
    # ──────────────────────────────────────────────
    # PUBLICATION STATUT
    # ──────────────────────────────────────────────
    
    def _publish_status(self):
        """Publie le statut actuel de la simulation via MQTT"""
        try:
            status = {
                "mode": self.mode,
                "current_scenario": self.current_scenario.name if self.current_scenario else "none",
                "scenario_key": self._get_current_key(),
                "scenario_index": self.current_scenario_index,
                "cycle_duration": self.cycle_duration,
                "available_scenarios": list(SCENARIOS_BY_KEY.keys()),
                "timestamp": get_timestamp_iso()
            }
            self.mqtt_client.publish(self.status_topic, status)
        except Exception as e:
            logger.error(f"Erreur publication statut : {e}")
    
    def _get_current_key(self):
        """Retourne la clé du scénario actuel"""
        if not self.current_scenario:
            return "none"
        for key, scenario in SCENARIOS_BY_KEY.items():
            if scenario == self.current_scenario:
                return key
        return "unknown"
    
    # ──────────────────────────────────────────────
    # BOUCLE PRINCIPALE
    # ──────────────────────────────────────────────
    
    def _cycle_loop(self):
        """
        Boucle principale du gestionnaire :
        - Mode auto : cycle à travers les scénarios
        - Mode manual : attend les commandes MQTT
        """
        # Appliquer le premier scénario immédiatement
        if ALL_SCENARIOS:
            self._apply_scenario(ALL_SCENARIOS[0])
            self._publish_status()
        
        while self.running:
            if self.mode == "auto":
                # Attendre la durée du cycle (vérifier chaque seconde pour réagir aux changements de mode)
                elapsed = 0
                while elapsed < self.cycle_duration and self.running and self.mode == "auto":
                    time.sleep(1)
                    elapsed += 1
                
                # Passer au scénario suivant
                if self.running and self.mode == "auto":
                    self.current_scenario_index = (self.current_scenario_index + 1) % len(ALL_SCENARIOS)
                    scenario = ALL_SCENARIOS[self.current_scenario_index]
                    self._apply_scenario(scenario)
                    self._publish_status()
            else:
                # Mode manual : juste attendre, les commandes sont gérées par le callback MQTT
                time.sleep(1)
    
    # ──────────────────────────────────────────────
    # START / STOP
    # ──────────────────────────────────────────────
    
    def start(self):
        """Démarre le gestionnaire de scénarios"""
        logger.info("=" * 60)
        logger.info("🚀 DÉMARRAGE GESTIONNAIRE DE SCÉNARIOS")
        logger.info(f"   📋 Mode : {self.mode}")
        logger.info(f"   ⏱️  Durée par scénario : {self.cycle_duration}s")
        logger.info(f"   📡 Topic contrôle : {self.control_topic}")
        logger.info(f"   📊 Topic statut : {self.status_topic}")
        logger.info(f"   🔢 Scénarios disponibles : {list(SCENARIOS_BY_KEY.keys())}")
        logger.info("=" * 60)
        
        self.running = True
        
        # Configurer écoute MQTT pour les commandes
        self._setup_mqtt_control()
        
        # Démarrer la boucle de cycle dans un thread
        self._thread = threading.Thread(target=self._cycle_loop, daemon=True)
        self._thread.start()
    
    def stop(self):
        """Arrête le gestionnaire de scénarios"""
        logger.info("🛑 Arrêt gestionnaire de scénarios")
        self.running = False
    
    def force_scenario(self, scenario):
        """
        Force un scénario spécifique (usage programmatique)
        
        Args:
            scenario (TimeScenario): Scénario à appliquer
        """
        logger.info(f"🔧 Forçage du scénario : {scenario.name}")
        self._apply_scenario(scenario)
        self._publish_status()


# Test standalone
if __name__ == "__main__":
    from scenarios.time_scenarios import ALL_SCENARIOS
    
    logger.info("Test gestionnaire de scénarios")
    logger.info("=" * 60)
    
    # Afficher tous les scénarios
    logger.info("Scénarios disponibles :")
    for key, scenario in SCENARIOS_BY_KEY.items():
        logger.info(f"   - {key} : {scenario}")
    
    # Créer un gestionnaire (sans zones pour le test)
    manager = ScenarioManager()
    manager.start()
    
    try:
        logger.info("\n💡 Monitoring des changements de scénarios...")
        logger.info("   (Appuyez sur Ctrl+C pour arrêter)\n")
        
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        logger.info("\n🛑 Arrêt demandé...")
        manager.stop()
