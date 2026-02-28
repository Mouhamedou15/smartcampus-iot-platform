package com.smartcampus.iot.mqtt;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcampus.iot.dto.DeviceRegistrationRequest;
import com.smartcampus.iot.service.DeviceRegistrationService;
import com.smartcampus.iot.service.DataConsultationService;
import com.smartcampus.iot.service.ActionExecutionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Router messages MQTTs(reçoit les messages MQTTs)
 */
@Component
public class MqttMessageHandler {

    private static final Logger logger = LoggerFactory.getLogger(MqttMessageHandler.class);

    @Autowired
    private DeviceRegistrationService deviceRegistrationService;

    @Autowired
    private DataConsultationService dataConsultationService;

    @Autowired
    private ActionExecutionService actionExecutionService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Traiter un message MQTT selon son topic
     *
     * @param topic Topic MQTT
     * @param payload Contenu du message (JSON)
     */
    public void handleMessage(String topic, String payload) {
        logger.debug("Traitement message - Topic: {}", topic);

        try {
            // Router le message selon le topic
            if (topic.equals("campus/registration/announce")) {
                handleDeviceRegistration(payload);

            } else if (topic.startsWith("campus/zone1/classroom/")) {
                handleClassroomData(topic, payload);

            } else if (topic.startsWith("campus/zone2/library/")) {
                handleLibraryData(topic, payload);

            } else if (topic.startsWith("campus/zone3/parking/")) {
                handleParkingData(topic, payload);

            } else {
                logger.warn("Topic non géré: {}", topic);
            }

        } catch (Exception e) {
            logger.error("Erreur lors du traitement du message MQTT sur topic '{}': {}",
                    topic, e.getMessage(), e);
        }
    }

    /**
     * Traiter l'enregistrement d'un nouveau dispositif
     */
    private void handleDeviceRegistration(String payload) {
        try {
            DeviceRegistrationRequest request = objectMapper.readValue(
                    payload,
                    DeviceRegistrationRequest.class
            );

            logger.info("Enregistrement dispositif: {}", request.getDeviceId());
            deviceRegistrationService.registerDevice(request);

        } catch (Exception e) {
            logger.error("Erreur lors de l'enregistrement du dispositif: {}", e.getMessage(), e);
        }
    }

    /**
     * Traiter les données des capteurs de salle de classe
     */
    private void handleClassroomData(String topic, String payload) {
        try {
            // Extraire deviceId et sensorType du topic
            // Format: campus/zone1/classroom/{roomId}/{sensorType}
            String[] parts = topic.split("/");
            if (parts.length >= 5) {
                String roomId = parts[3];
                String sensorType = parts[4];

                // Parser les données
                @SuppressWarnings("unchecked")
                Map<String, Object> data = objectMapper.readValue(payload, Map.class);

                String deviceId = (String) data.get("device_id");

                // Si c'est une commande d'actionneur (ventilation, lumières)
                if (topic.contains("/ventilation/state") || topic.contains("/lights/state")) {
                    logger.debug("État actionneur reçu - Room: {}, Type: {}", roomId, sensorType);
                    // Mise à jour état dans la base (future implémentation)
                } else {
                    // Données de capteur
                    logger.debug("Données capteur reçues - Room: {}, Type: {}", roomId, sensorType);
                    dataConsultationService.storeSensorData(deviceId, data);
                }
            }

        } catch (Exception e) {
            logger.error("Erreur traitement données classroom: {}", e.getMessage(), e);
        }
    }

    /**
     * Traiter les données des capteurs de bibliothèque
     */
    private void handleLibraryData(String topic, String payload) {
        try {
            // Format: campus/zone2/library/{sensorType}
            String[] parts = topic.split("/");
            if (parts.length >= 4) {
                String sensorType = parts[3];

                @SuppressWarnings("unchecked")
                Map<String, Object> data = objectMapper.readValue(payload, Map.class);

                String deviceId = (String) data.get("device_id");

                // Si c'est un événement RFID
                if (topic.contains("/rfid/events")) {
                    logger.info("Événement RFID reçu - Création Event");
                    actionExecutionService.handleRFIDEvent(data);
                } else {
                    logger.debug("Données capteur bibliothèque - Type: {}", sensorType);
                    dataConsultationService.storeSensorData(deviceId, data);
                }
            }

        } catch (Exception e) {
            logger.error("Erreur traitement données library: {}", e.getMessage(), e);
        }
    }

    /**
     * Traiter les données du parking
     */
    private void handleParkingData(String topic, String payload) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> data = objectMapper.readValue(payload, Map.class);

            // Caméra - Détection véhicule
            if (topic.contains("/camera/detection")) {
                logger.info("Détection véhicule parking");
                actionExecutionService.handleVehicleDetection(data);

                // Barrière - État
            } else if (topic.contains("/barrier/state")) {
                logger.debug("État barrière reçu: {}", data.get("state"));
                // Mise à jour état barrière (future implémentation)

                // Capteurs places
            } else {
                String deviceId = (String) data.get("device_id");
                logger.debug("Données capteur parking reçues");
                dataConsultationService.storeSensorData(deviceId, data);
            }

        } catch (Exception e) {
            logger.error("Erreur traitement données parking: {}", e.getMessage(), e);
        }
    }
}