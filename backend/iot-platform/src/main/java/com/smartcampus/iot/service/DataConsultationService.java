package com.smartcampus.iot.service;

import com.smartcampus.iot.exception.DeviceNotFoundException;
import com.smartcampus.iot.model.Device;
import com.smartcampus.iot.model.SensorData;
import com.smartcampus.iot.repository.DeviceRepository;
import com.smartcampus.iot.repository.SensorDataRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service 3 : Consultation des données capteurs
 */
@Service
public class DataConsultationService {

    private static final Logger logger = LoggerFactory.getLogger(DataConsultationService.class);

    @Autowired
    private SensorDataRepository sensorDataRepository;

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private EventManagementService eventManagementService;

    // Seuils configurables depuis application.properties
    @Value("${threshold.co2.warning:1500}")
    private double co2WarningThreshold;

    @Value("${threshold.co2.critical:2000}")
    private double co2CriticalThreshold;

    @Value("${threshold.occupation.warning:70}")
    private double occupationWarningThreshold;

    @Value("${threshold.noise.critical:65}")
    private double noiseCriticalThreshold;

    /**
     * Stocker les données d'un capteur (appelé depuis MqttMessageHandler)
     */
    public SensorData storeSensorData(String deviceId, Map<String, Object> data) {
        logger.debug("Stockage données pour device: {}", deviceId);

        try {
            // Récupérer le dispositif
            Device device = deviceRepository.findByDeviceId(deviceId)
                    .orElseThrow(() -> new DeviceNotFoundException(deviceId));

            // Extraire la valeur
            Double value = extractValue(data);

            // Créer l'entité SensorData
            SensorData sensorData = new SensorData();
            sensorData.setDeviceId(deviceId);
            sensorData.setValue(value);
            sensorData.setUnit(device.getUnit());
            sensorData.setTimestamp(LocalDateTime.now());
            sensorData.setZone(device.getZone());
            sensorData.setLocation(device.getLocation());

            // Déterminer le statut en fonction des seuils
            String status = determineStatus(device.getSensorType(), value);
            sensorData.setStatus(status);

            // Sauvegarder
            SensorData saved = sensorDataRepository.save(sensorData);
            logger.debug("Données sauvegardées - Device: {}, Value: {}, Status: {}",
                    deviceId, value, status);

            // Vérifier les seuils et créer des événements si nécessaire
            checkThresholdsAndCreateEvents(device, value, status);

            return saved;

        } catch (Exception e) {
            logger.error("Erreur lors du stockage des données pour device {}: {}",
                    deviceId, e.getMessage(), e);
            throw new RuntimeException("Erreur stockage données", e);
        }
    }

    /**
     * Extraire la valeur numérique depuis les données MQTT
     */
    private Double extractValue(Map<String, Object> data) {
        Object valueObj = data.get("value");

        if (valueObj instanceof Number) {
            return ((Number) valueObj).doubleValue();
        } else if (valueObj instanceof String) {
            try {
                return Double.parseDouble((String) valueObj);
            } catch (NumberFormatException e) {
                logger.warn("Valeur non numérique: {}", valueObj);
                return 0.0;
            }
        } else if (valueObj instanceof Boolean) {
            // Pour les capteurs booléens (occupation true/false)
            return ((Boolean) valueObj) ? 1.0 : 0.0;
        }

        return 0.0;
    }

    /**
     * Déterminer le statut en fonction du type de capteur et de la valeur
     */
    private String determineStatus(String sensorType, Double value) {
        if (sensorType == null) return "normal";

        switch (sensorType.toLowerCase()) {
            case "co2":
                if (value > co2CriticalThreshold) return "critical";
                if (value > co2WarningThreshold) return "warning";
                return "normal";

            case "noise":
            case "bruit":
                if (value > noiseCriticalThreshold) return "warning";
                return "normal";

            case "occupation":
                if (value > occupationWarningThreshold) return "warning";
                return "normal";

            default:
                return "normal";
        }
    }

    /**
     * Vérifier les seuils et créer des événements
     */
    private void checkThresholdsAndCreateEvents(Device device, Double value, String status) {
        if (!status.equals("normal")) {
            String sensorType = device.getSensorType();

            // Créer événement selon le type
            if (sensorType != null) {
                switch (sensorType.toLowerCase()) {
                    case "co2":
                        eventManagementService.createCO2AlertEvent(device, value);
                        break;
                    case "noise":
                    case "bruit":
                        eventManagementService.createNoiseAlertEvent(device, value);
                        break;
                    case "occupation":
                        eventManagementService.createOccupationAlertEvent(device, value);
                        break;
                }
            }
        }
    }

    /**
     * Récupérer les dernières données d'un capteur
     */
    public List<SensorData> getLatestData(String deviceId, int limit) {
        logger.debug("Récupération des {} dernières données pour device: {}", limit, deviceId);

        // Vérifier que le device existe
        if (!deviceRepository.existsByDeviceId(deviceId)) {
            throw new DeviceNotFoundException(deviceId);
        }

        return sensorDataRepository.findTop10ByDeviceIdOrderByTimestampDesc(deviceId);
    }

    /**
     * Récupérer la dernière mesure d'un capteur
     */
    public SensorData getLastMeasurement(String deviceId) {
        logger.debug("Récupération de la dernière mesure pour device: {}", deviceId);

        if (!deviceRepository.existsByDeviceId(deviceId)) {
            throw new DeviceNotFoundException(deviceId);
        }

        return sensorDataRepository.findTopByDeviceIdOrderByTimestampDesc(deviceId);
    }

    /**
     * Récupérer l'historique d'un capteur sur une période
     */
    public List<SensorData> getHistoricalData(String deviceId, LocalDateTime start, LocalDateTime end) {
        logger.debug("Récupération historique device: {} de {} à {}", deviceId, start, end);

        if (!deviceRepository.existsByDeviceId(deviceId)) {
            throw new DeviceNotFoundException(deviceId);
        }

        return sensorDataRepository.findByDeviceIdAndTimestampBetween(deviceId, start, end);
    }

    /**
     * Récupérer toutes les données d'une zone
     */
    public List<SensorData> getDataByZone(String zone) {
        logger.debug("Récupération des données de la zone: {}", zone);
        return sensorDataRepository.findByZone(zone);
    }

    /**
     * Récupérer les données avec un statut spécifique
     */
    public List<SensorData> getDataByStatus(String status) {
        logger.debug("Récupération des données avec statut: {}", status);
        return sensorDataRepository.findByStatus(status);
    }

    /**
     * Récupérer l'état actuel de tous les capteurs d'une zone
     */
    public Map<String, Object> getCurrentZoneState(String zone) {
        logger.debug("Récupération de l'état actuel de la zone: {}", zone);

        // Récupérer tous les capteurs de la zone
        List<Device> sensors = deviceRepository.findByZoneAndType(zone, "sensor");

        Map<String, Object> zoneState = new HashMap<>();
        zoneState.put("zone", zone);
        zoneState.put("timestamp", LocalDateTime.now());

        List<Map<String, Object>> sensorsData = new ArrayList<>();

        for (Device sensor : sensors) {
            SensorData lastData = sensorDataRepository.findTopByDeviceIdOrderByTimestampDesc(sensor.getDeviceId());

            if (lastData != null) {
                Map<String, Object> sensorInfo = new HashMap<>();
                sensorInfo.put("deviceId", sensor.getDeviceId());
                sensorInfo.put("sensorType", sensor.getSensorType());
                sensorInfo.put("location", sensor.getLocation());
                sensorInfo.put("value", lastData.getValue());
                sensorInfo.put("unit", lastData.getUnit());
                sensorInfo.put("status", lastData.getStatus());
                sensorInfo.put("timestamp", lastData.getTimestamp());

                sensorsData.add(sensorInfo);
            }
        }

        zoneState.put("sensors", sensorsData);
        zoneState.put("totalSensors", sensors.size());

        return zoneState;
    }

    /**
     * Récupérer une vue d'ensemble de toutes les zones
     */
    public Map<String, Object> getAllZonesOverview() {
        logger.debug("Récupération vue d'ensemble de toutes les zones");

        Map<String, Object> overview = new HashMap<>();
        overview.put("timestamp", LocalDateTime.now());

        // Zone 1 - Salles
        overview.put("zone1", getCurrentZoneState("zone1"));

        // Zone 2 - Bibliothèque
        overview.put("zone2", getCurrentZoneState("zone2"));

        // Zone 3 - Parking
        overview.put("zone3", getCurrentZoneState("zone3"));

        return overview;
    }

    /**
     * Calculer la moyenne d'un capteur sur une période
     */
    public Double getAverageValue(String deviceId, LocalDateTime start, LocalDateTime end) {
        logger.debug("Calcul moyenne pour device: {} de {} à {}", deviceId, start, end);

        List<SensorData> data = getHistoricalData(deviceId, start, end);

        if (data.isEmpty()) {
            return 0.0;
        }

        return data.stream()
                .mapToDouble(SensorData::getValue)
                .average()
                .orElse(0.0);
    }

    /**
     * Récupérer les alertes actives (données avec statut warning ou critical)
     */
    public List<SensorData> getActiveAlerts() {
        logger.debug("Récupération des alertes actives");

        List<SensorData> warnings = sensorDataRepository.findByStatus("warning");
        List<SensorData> criticals = sensorDataRepository.findByStatus("critical");

        List<SensorData> allAlerts = new ArrayList<>();
        allAlerts.addAll(criticals);
        allAlerts.addAll(warnings);

        // Trier par timestamp décroissant
        return allAlerts.stream()
                .sorted(Comparator.comparing(SensorData::getTimestamp).reversed())
                .collect(Collectors.toList());
    }
}