package com.smartcampus.iot.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcampus.iot.dto.DeviceRegistrationRequest;
import com.smartcampus.iot.exception.InvalidPayloadException;
import com.smartcampus.iot.model.Device;
import com.smartcampus.iot.mqtt.MqttPublisher;
import com.smartcampus.iot.repository.DeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Service 1 : Enregistrement des dispositifs IoT
 */
@Service
public class DeviceRegistrationService {

    private static final Logger logger = LoggerFactory.getLogger(DeviceRegistrationService.class);

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private MqttPublisher mqttPublisher;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Enregistrer un nouveau dispositif IoT
     *
     * @param request Demande d'enregistrement
     * @return Device enregistré
     */
    public Device registerDevice(DeviceRegistrationRequest request) {
        logger.info("Enregistrement du dispositif: {}", request.getDeviceId());

        // 1. Validation
        validateDeviceRequest(request);

        // 2. Vérifier si le dispositif existe déjà
        if (deviceRepository.existsByDeviceId(request.getDeviceId())) {
            logger.warn("Dispositif {} déjà enregistré, mise à jour...", request.getDeviceId());
            return updateExistingDevice(request);
        }

        // 3. Créer l'entité Device
        Device device = new Device();
        device.setDeviceId(request.getDeviceId());
        device.setType(request.getType());
        device.setSensorType(request.getSensorType());
        device.setZone(request.getZone());
        device.setLocation(request.getLocation());
        device.setUnit(request.getUnit());
        device.setCapabilities(request.getCapabilities());
        device.setStatus(request.getStatus() != null ? request.getStatus() : "online");
        device.setRegisteredAt(LocalDateTime.now());
        device.setLastSeen(LocalDateTime.now());

        // 4. Sauvegarder dans MongoDB
        Device savedDevice = deviceRepository.save(device);
        logger.info("Dispositif {} enregistré avec succès", savedDevice.getDeviceId());

        // 5. Envoyer confirmation MQTT
        sendRegistrationConfirmation(savedDevice);

        return savedDevice;
    }

    /**
     * Valider la demande d'enregistrement
     */
    private void validateDeviceRequest(DeviceRegistrationRequest request) {
        if (request.getDeviceId() == null || request.getDeviceId().trim().isEmpty()) {
            throw new InvalidPayloadException("deviceId", "Device ID est obligatoire");
        }

        if (request.getType() == null || request.getType().trim().isEmpty()) {
            throw new InvalidPayloadException("type", "Type est obligatoire");
        }

        // Valider le type (sensor ou actuator)
        if (!request.getType().equals("sensor") && !request.getType().equals("actuator")) {
            throw new InvalidPayloadException("type", "Type doit être 'sensor' ou 'actuator'");
        }

        if (request.getZone() == null || request.getZone().trim().isEmpty()) {
            throw new InvalidPayloadException("zone", "Zone est obligatoire");
        }

        if (request.getLocation() == null || request.getLocation().trim().isEmpty()) {
            throw new InvalidPayloadException("location", "Location est obligatoire");
        }

        if (request.getCapabilities() == null || request.getCapabilities().isEmpty()) {
            throw new InvalidPayloadException("capabilities", "Capabilities sont obligatoires");
        }
    }

    /**
     * Mettre à jour un dispositif existant
     */
    private Device updateExistingDevice(DeviceRegistrationRequest request) {
        Device existingDevice = deviceRepository.findByDeviceId(request.getDeviceId())
                .orElseThrow(() -> new InvalidPayloadException("Device non trouvé pour mise à jour"));

        // Mise à jour des champs
        existingDevice.setStatus(request.getStatus() != null ? request.getStatus() : "online");
        existingDevice.setLastSeen(LocalDateTime.now());
        existingDevice.setLocation(request.getLocation());
        existingDevice.setUnit(request.getUnit());
        existingDevice.setCapabilities(request.getCapabilities());

        Device updatedDevice = deviceRepository.save(existingDevice);
        logger.info("Dispositif {} mis à jour", updatedDevice.getDeviceId());

        // Envoyer confirmation
        sendRegistrationConfirmation(updatedDevice);

        return updatedDevice;
    }

    /**
     * Envoyer confirmation d'enregistrement via MQTT
     */
    private void sendRegistrationConfirmation(Device device) {
        try {
            String topic = "campus/registration/confirm/" + device.getDeviceId();

            // Déterminer le topic assigné selon le type de dispositif
            String assignedTopic = buildAssignedTopic(device);

            Map<String, Object> confirmation = new HashMap<>();
            confirmation.put("status", "registered");
            confirmation.put("device_id", device.getDeviceId());
            confirmation.put("assigned_topic", assignedTopic);
            confirmation.put("timestamp", LocalDateTime.now().toString());

            String payload = objectMapper.writeValueAsString(confirmation);
            mqttPublisher.publish(topic, payload);

            logger.debug("Confirmation envoyée sur topic: {}", topic);

        } catch (Exception e) {
            logger.error("Erreur lors de l'envoi de la confirmation MQTT: {}", e.getMessage(), e);
        }
    }

    /**
     * Construire le topic MQTT assigné au dispositif
     */
    private String buildAssignedTopic(Device device) {
        String zone = device.getZone();
        String location = device.getLocation().toLowerCase();
        String sensorType = device.getSensorType() != null ? device.getSensorType().toLowerCase() : "";

        if (zone.equals("zone1")) {
            // Zone 1 - Salles : campus/zone1/classroom/{roomId}/{sensorType}
            return String.format("campus/zone1/classroom/%s/%s", location, sensorType);

        } else if (zone.equals("zone2")) {
            // Zone 2 - Bibliothèque : campus/zone2/library/{sensorType}
            return String.format("campus/zone2/library/%s", sensorType);

        } else if (zone.equals("zone3")) {
            // Zone 3 - Parking : campus/zone3/parking/{sensorType}
            return String.format("campus/zone3/parking/%s", sensorType);

        } else {
            // Topic générique
            return String.format("campus/%s/%s", zone, device.getDeviceId());
        }
    }

    /**
     * Supprimer un dispositif (désactivation)
     */
    public void unregisterDevice(String deviceId) {
        logger.info("Désactivation du dispositif: {}", deviceId);

        Device device = deviceRepository.findByDeviceId(deviceId)
                .orElseThrow(() -> new InvalidPayloadException("Device non trouvé: " + deviceId));

        device.setStatus("offline");
        device.setLastSeen(LocalDateTime.now());
        deviceRepository.save(device);

        logger.info("Dispositif {} désactivé", deviceId);
    }

    /**
     * Mettre à jour le statut d'un dispositif
     */
    public void updateDeviceStatus(String deviceId, String status) {
        Device device = deviceRepository.findByDeviceId(deviceId)
                .orElseThrow(() -> new InvalidPayloadException("Device non trouvé: " + deviceId));

        device.setStatus(status);
        device.setLastSeen(LocalDateTime.now());
        deviceRepository.save(device);

        logger.debug("Statut du dispositif {} mis à jour: {}", deviceId, status);
    }
}