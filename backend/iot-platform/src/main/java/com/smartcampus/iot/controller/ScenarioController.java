package com.smartcampus.iot.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcampus.iot.dto.ApiResponse;
import com.smartcampus.iot.mqtt.MqttPublisher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Controller pour gérer les scénarios de simulation IoT
 */
@RestController
@RequestMapping("/api/scenarios")
@CrossOrigin(origins = "*")
public class ScenarioController {

    private static final Logger logger = LoggerFactory.getLogger(ScenarioController.class);

    @Autowired
    private MqttPublisher mqttPublisher;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // État du scénario actuel (gardé en mémoire)
    private String currentScenario = getCurrentScenarioByTime();
    private String currentMode = "auto";  // "auto" ou "manual"
    private LocalDateTime lastUpdate = LocalDateTime.now();

    /**
     * Déterminer le scénario actuel selon l'heure système
     */
    private static String getCurrentScenarioByTime() {
        int hour = LocalTime.now().getHour();
        if (hour >= 8 && hour < 12)  return "morning";
        if (hour >= 12 && hour < 14) return "lunch";
        if (hour >= 14 && hour < 18) return "afternoon";
        return "night";
    }

    /**
     * GET /api/scenarios/status - Obtenir le statut actuel
     */
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus() {
        logger.info("GET /api/scenarios/status");

        Map<String, Object> status = new HashMap<>();
        status.put("currentScenario", currentScenario);
        status.put("mode", currentMode);
        status.put("lastUpdate", lastUpdate);
        status.put("systemTime", LocalTime.now());
        status.put("autoScenario", getCurrentScenarioByTime());

        return ResponseEntity.ok(
                ApiResponse.success("Statut scénarios", status)
        );
    }

    /**
     * POST /api/scenarios/set - Définir un scénario manuellement
     */
    @PostMapping("/set")
    public ResponseEntity<ApiResponse<Map<String, Object>>> setScenario(
            @RequestBody Map<String, String> request
    ) {
        String scenario = request.get("scenario");
        logger.info("POST /api/scenarios/set - Scénario: {}", scenario);

        // Valider le scénario
        if (scenario == null || !isValidScenario(scenario)) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.error("Scénario invalide. Utilisez: morning, lunch, afternoon, night")
            );
        }

        try {
            // Publier la commande MQTT vers le simulateur
            Map<String, Object> command = new HashMap<>();
            command.put("action", "set_scenario");
            command.put("scenario", scenario);

            String payload = objectMapper.writeValueAsString(command);
            mqttPublisher.publish("campus/simulation/control", payload);

            // Mettre à jour l'état interne
            currentScenario = scenario;
            currentMode = "manual";  // Passage en mode manuel
            lastUpdate = LocalDateTime.now();

            logger.info("✅ Scénario '{}' activé via MQTT (mode manuel)", scenario);

            Map<String, Object> response = new HashMap<>();
            response.put("scenario", scenario);
            response.put("mode", currentMode);
            response.put("timestamp", lastUpdate);

            return ResponseEntity.ok(
                    ApiResponse.success("Scénario activé", response)
            );

        } catch (Exception e) {
            logger.error("Erreur lors de l'activation du scénario: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(
                    ApiResponse.error("Erreur lors de l'activation du scénario")
            );
        }
    }

    /**
     * POST /api/scenarios/mode - Changer le mode (auto/manual)
     */
    @PostMapping("/mode")
    public ResponseEntity<ApiResponse<Map<String, Object>>> setMode(
            @RequestBody Map<String, String> request
    ) {
        String mode = request.get("mode");
        logger.info("POST /api/scenarios/mode - Mode: {}", mode);

        if (mode == null || (!mode.equals("auto") && !mode.equals("manual"))) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.error("Mode invalide. Utilisez: auto ou manual")
            );
        }

        try {
            // Publier la commande MQTT
            Map<String, Object> command = new HashMap<>();
            command.put("action", "set_mode");
            command.put("mode", mode);

            String payload = objectMapper.writeValueAsString(command);
            mqttPublisher.publish("campus/simulation/control", payload);

            // Mettre à jour l'état
            currentMode = mode;
            lastUpdate = LocalDateTime.now();

            // Si passage en mode auto, mettre à jour le scénario selon l'heure
            if (mode.equals("auto")) {
                currentScenario = getCurrentScenarioByTime();
            }

            logger.info("✅ Mode changé → {}", mode);

            Map<String, Object> response = new HashMap<>();
            response.put("mode", currentMode);
            response.put("currentScenario", currentScenario);
            response.put("timestamp", lastUpdate);

            return ResponseEntity.ok(
                    ApiResponse.success("Mode changé", response)
            );

        } catch (Exception e) {
            logger.error("Erreur lors du changement de mode: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(
                    ApiResponse.error("Erreur lors du changement de mode")
            );
        }
    }

    /**
     * Valider un nom de scénario
     */
    private boolean isValidScenario(String scenario) {
        return scenario.equals("morning") || scenario.equals("lunch")
                || scenario.equals("afternoon") || scenario.equals("night");
    }
}
