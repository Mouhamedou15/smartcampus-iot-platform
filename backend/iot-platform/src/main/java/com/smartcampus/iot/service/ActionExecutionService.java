package com.smartcampus.iot.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcampus.iot.dto.ActionRequest;
import com.smartcampus.iot.exception.DeviceNotFoundException;
import com.smartcampus.iot.exception.InvalidPayloadException;
import com.smartcampus.iot.model.Device;
import com.smartcampus.iot.mqtt.MqttPublisher;
import com.smartcampus.iot.repository.DeviceRepository;
import com.smartcampus.iot.repository.SensorDataRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service 4 : Exécution d'actions sur les actionneurs
 */
@Service
public class ActionExecutionService {

    private static final Logger logger = LoggerFactory.getLogger(ActionExecutionService.class);

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private SensorDataRepository sensorDataRepository;

    @Autowired
    private MqttPublisher mqttPublisher;

    @Autowired
    @Lazy
    private EventManagementService eventManagementService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Exécuter une action sur un actionneur
     */
    public Map<String, Object> executeAction(ActionRequest request) {
        logger.info("Exécution action - Device: {}, Action: {}",
                request.getDeviceId(), request.getAction());

        // 1. Validation
        validateActionRequest(request);

        // 2. Vérifier que le dispositif existe et est un actionneur
        Device device = deviceRepository.findByDeviceId(request.getDeviceId())
                .orElseThrow(() -> new DeviceNotFoundException(request.getDeviceId()));

        if (!device.getType().equals("actuator")) {
            throw new InvalidPayloadException("Le dispositif " + request.getDeviceId() +
                    " n'est pas un actionneur");
        }

        // 3. Vérifier que l'actionneur est en ligne
        if (!device.getStatus().equals("online")) {
            throw new InvalidPayloadException("L'actionneur " + request.getDeviceId() +
                    " est hors ligne");
        }

        // 4. Construire et publier la commande MQTT
        String topic = buildActionTopic(device);
        Map<String, Object> command = buildActionCommand(request);

        try {
            String payload = objectMapper.writeValueAsString(command);
            mqttPublisher.publish(topic, payload);

            logger.info("Commande envoyée sur topic '{}': {}", topic, payload);

            // 5. Retourner la confirmation
            Map<String, Object> response = new HashMap<>();
            response.put("status", "sent");
            response.put("deviceId", request.getDeviceId());
            response.put("action", request.getAction());
            response.put("topic", topic);
            response.put("timestamp", LocalDateTime.now());

            return response;

        } catch (Exception e) {
            logger.error("Erreur lors de l'envoi de la commande: {}", e.getMessage(), e);
            throw new RuntimeException("Échec de l'exécution de l'action", e);
        }
    }

    /**
     * Valider la demande d'action
     */
    private void validateActionRequest(ActionRequest request) {
        if (request.getDeviceId() == null || request.getDeviceId().trim().isEmpty()) {
            throw new InvalidPayloadException("deviceId", "Device ID est obligatoire");
        }

        if (request.getAction() == null || request.getAction().trim().isEmpty()) {
            throw new InvalidPayloadException("action", "Action est obligatoire");
        }
    }

    /**
     * Construire le topic MQTT pour l'action
     */
    private String buildActionTopic(Device device) {
        String zone = device.getZone();
        String location = device.getLocation().toLowerCase();
        String actuatorType = device.getSensorType() != null ? device.getSensorType().toLowerCase() : "";

        if (zone.equals("zone1")) {
            // Zone 1 - Ventilation ou Lumières
            return String.format("campus/zone1/classroom/%s/%s/command", location, actuatorType);

        } else if (zone.equals("zone3")) {
            // Zone 3 - Barrière parking
            return "campus/zone3/parking/barrier/command";

        } else {
            // Topic générique
            return String.format("campus/%s/%s/command", zone, device.getDeviceId());
        }
    }

    /**
     * Construire la commande d'action
     */
    private Map<String, Object> buildActionCommand(ActionRequest request) {
        Map<String, Object> command = new HashMap<>();
        command.put("action", request.getAction());
        command.put("timestamp", LocalDateTime.now().toString());

        if (request.getDuration() != null) {
            command.put("duration", request.getDuration());
        }

        if (request.getIntensity() != null) {
            command.put("intensity", request.getIntensity());
        }

        if (request.getParameters() != null) {
            command.putAll(request.getParameters());
        }

        if (request.getRequestedBy() != null) {
            command.put("requested_by", request.getRequestedBy());
        }

        return command;
    }

    /**
     * Activer la ventilation d'une salle (action automatique)
     */
    public void activateVentilation(String classroomId, int duration) {
        logger.info("Activation ventilation automatique - Salle: {}, Durée: {}min",
                classroomId, duration);

        // Trouver l'actionneur de ventilation pour cette salle
        String deviceId = "VENTILATION_" + classroomId;

        ActionRequest request = new ActionRequest();
        request.setDeviceId(deviceId);
        request.setAction("start");
        request.setDuration(duration);
        request.setIntensity(80); // Intensité par défaut 80%
        request.setRequestedBy("system");

        try {
            executeAction(request);
        } catch (DeviceNotFoundException e) {
            logger.warn("Actionneur ventilation non trouvé pour salle: {}", classroomId);
        }
    }

    /**
     * Contrôler l'éclairage d'une salle
     */
    public void controlLights(String classroomId, String action, Integer intensity) {
        logger.info("Contrôle éclairage - Salle: {}, Action: {}", classroomId, action);

        String deviceId = "LIGHTS_" + classroomId;

        ActionRequest request = new ActionRequest();
        request.setDeviceId(deviceId);
        request.setAction(action); // "on" ou "off"
        request.setIntensity(intensity);
        request.setRequestedBy("system");

        try {
            executeAction(request);
        } catch (DeviceNotFoundException e) {
            logger.warn("Actionneur lumières non trouvé pour salle: {}", classroomId);
        }
    }

    /**
     * Gérer la détection de véhicule au parking
     */
    public void handleVehicleDetection(Map<String, Object> detectionData) {
        logger.info("Traitement détection véhicule parking");

        try {
            String plate = (String) detectionData.get("plate");
            String direction = (String) detectionData.get("direction");

            if (!"entry".equals(direction)) {
                logger.debug("Véhicule en sortie, ouverture automatique barrière");
                openBarrier("exit");
                return;
            }

            // Vérifier autorisation (simulation - normalement requête BD)
            boolean isAuthorized = checkVehicleAuthorization(plate);

            if (!isAuthorized) {
                logger.warn("Véhicule non autorisé: {}", plate);
                return;
            }

            // Vérifier places disponibles
            boolean hasAvailableSpots = checkAvailableSpots();

            if (!hasAvailableSpots) {
                logger.warn("Parking complet, véhicule {} refusé", plate);
                return;
            }

            // Conditions OK → Ouvrir barrière
            logger.info("Véhicule {} autorisé, ouverture barrière", plate);
            openBarrier(plate);

        } catch (Exception e) {
            logger.error("Erreur traitement détection véhicule: {}", e.getMessage(), e);
        }
    }

    /**
     * Vérifier si un véhicule est autorisé (simulation)
     */
    private boolean checkVehicleAuthorization(String plate) {
        // TODO: Implémenter vérification réelle dans une table MongoDB "authorized_vehicles"
        // Pour l'instant, simuler avec des plaques autorisées
        List<String> authorizedPlates = List.of("ABC-1234", "XYZ-5678", "DEF-9012");
        return authorizedPlates.contains(plate);
    }

    /**
     * Vérifier si des places sont disponibles
     */
    private boolean checkAvailableSpots() {
        // Compter les places disponibles depuis les dernières données
        // TODO: Implémenter logique réelle de comptage
        // Pour l'instant, simuler
        return true; // Simplification
    }

    /**
     * Ouvrir la barrière du parking
     */
    private void openBarrier(String vehicleId) {
        logger.info("Commande ouverture barrière pour véhicule: {}", vehicleId);

        ActionRequest request = new ActionRequest();
        request.setDeviceId("BARRIER_PARKING");
        request.setAction("open");
        request.setRequestedBy("system");

        Map<String, Object> params = new HashMap<>();
        params.put("vehicle_id", vehicleId);
        request.setParameters(params);

        try {
            executeAction(request);
        } catch (Exception e) {
            logger.error("Erreur ouverture barrière: {}", e.getMessage(), e);
        }
    }

    /**
     * Fermer la barrière du parking
     */
    public void closeBarrier() {
        logger.info("Commande fermeture barrière");

        ActionRequest request = new ActionRequest();
        request.setDeviceId("BARRIER_PARKING");
        request.setAction("close");
        request.setRequestedBy("system");

        try {
            executeAction(request);
        } catch (Exception e) {
            logger.error("Erreur fermeture barrière: {}", e.getMessage(), e);
        }
    }

    /**
     * Gérer un événement RFID de la bibliothèque
     */
    public void handleRFIDEvent(Map<String, Object> rfidData) {
        logger.info("Traitement événement RFID bibliothèque");

        try {
            String deviceId = (String) rfidData.get("device_id");
            String eventType = (String) rfidData.get("event_type");
            String badgeId = (String) rfidData.get("badge_id");
            Boolean authorized = (Boolean) rfidData.getOrDefault("authorized", true);

            String mongoEventType;
            String description;

            if ("entry".equals(eventType)) {
                if (authorized) {
                    mongoEventType = "rfid_entry";
                    description = String.format("Entrée autorisée - Badge: %s", badgeId);
                } else {
                    mongoEventType = "rfid_denied";
                    description = String.format("Badge refusé - Badge: %s", badgeId);
                }
            } else if ("exit".equals(eventType)) {
                mongoEventType = "rfid_exit";
                Integer duration = (Integer) rfidData.get("duration_minutes");
                description = String.format("Sortie - Badge: %s - Durée: %d min",
                        badgeId, duration != null ? duration : 0);
            } else {
                mongoEventType = "rfid_event";
                description = "Événement RFID";
            }

            Map<String, Object> metadata = new HashMap<>();
            metadata.put("badge_id", badgeId);
            metadata.put("event_type", eventType);
            metadata.put("authorized", authorized);

            if (rfidData.containsKey("duration_minutes")) {
                metadata.put("duration_minutes", rfidData.get("duration_minutes"));
            }
            if (rfidData.containsKey("current_occupation")) {
                metadata.put("current_occupation", rfidData.get("current_occupation"));
            }
            if (rfidData.containsKey("total_seats")) {
                metadata.put("total_seats", rfidData.get("total_seats"));
            }

            String severity = authorized ? "info" : "warning";

            eventManagementService.createEvent(
                    mongoEventType,
                    deviceId,
                    "zone2",
                    "Library",
                    severity,
                    description,
                    metadata
            );

            logger.info("Événement RFID créé: {} - {}", mongoEventType, badgeId);

        } catch (Exception e) {
            logger.error("Erreur traitement événement RFID: {}", e.getMessage(), e);
        }
    }
}