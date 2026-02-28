package com.smartcampus.iot.service;

import com.smartcampus.iot.exception.DeviceNotFoundException;
import com.smartcampus.iot.model.Device;
import com.smartcampus.iot.repository.DeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service 2 : Découverte des dispositifs IoT
 */
@Service
public class DeviceDiscoveryService {

    private static final Logger logger = LoggerFactory.getLogger(DeviceDiscoveryService.class);

    @Autowired
    private DeviceRepository deviceRepository;

    /**
     * Récupérer tous les dispositifs
     */
    public List<Device> getAllDevices() {
        logger.debug("Récupération de tous les dispositifs");
        return deviceRepository.findAll();
    }

    /**
     * Récupérer un dispositif par son ID
     */
    public Device getDeviceById(String deviceId) {
        logger.debug("Récupération du dispositif: {}", deviceId);
        return deviceRepository.findByDeviceId(deviceId)
                .orElseThrow(() -> new DeviceNotFoundException(deviceId));
    }

    /**
     * Récupérer tous les dispositifs d'une zone
     */
    public List<Device> getDevicesByZone(String zone) {
        logger.debug("Récupération des dispositifs de la zone: {}", zone);
        return deviceRepository.findByZone(zone);
    }

    /**
     * Récupérer tous les dispositifs par type (sensor/actuator)
     */
    public List<Device> getDevicesByType(String type) {
        logger.debug("Récupération des dispositifs de type: {}", type);
        return deviceRepository.findByType(type);
    }

    /**
     * Récupérer les dispositifs par zone et type
     */
    public List<Device> getDevicesByZoneAndType(String zone, String type) {
        logger.debug("Récupération des dispositifs - Zone: {}, Type: {}", zone, type);
        return deviceRepository.findByZoneAndType(zone, type);
    }

    /**
     * Récupérer les dispositifs en ligne
     */
    public List<Device> getOnlineDevices() {
        logger.debug("Récupération des dispositifs en ligne");
        return deviceRepository.findByStatus("online");
    }

    /**
     * Récupérer les dispositifs hors ligne
     */
    public List<Device> getOfflineDevices() {
        logger.debug("Récupération des dispositifs hors ligne");
        return deviceRepository.findByStatus("offline");
    }

    /**
     * Récupérer un résumé des dispositifs par zone
     */
    public Map<String, Long> getDeviceCountByZone() {
        logger.debug("Calcul du nombre de dispositifs par zone");

        List<Device> allDevices = deviceRepository.findAll();

        return allDevices.stream()
                .collect(Collectors.groupingBy(
                        Device::getZone,
                        Collectors.counting()
                ));
    }

    /**
     * Récupérer un résumé des dispositifs par type
     */
    public Map<String, Long> getDeviceCountByType() {
        logger.debug("Calcul du nombre de dispositifs par type");

        List<Device> allDevices = deviceRepository.findAll();

        return allDevices.stream()
                .collect(Collectors.groupingBy(
                        Device::getType,
                        Collectors.counting()
                ));
    }

    /**
     * Récupérer un résumé des dispositifs par statut
     */
    public Map<String, Long> getDeviceCountByStatus() {
        logger.debug("Calcul du nombre de dispositifs par statut");

        List<Device> allDevices = deviceRepository.findAll();

        return allDevices.stream()
                .collect(Collectors.groupingBy(
                        Device::getStatus,
                        Collectors.counting()
                ));
    }

    /**
     * Récupérer tous les capteurs d'une zone spécifique
     */
    public List<Device> getSensorsByZone(String zone) {
        logger.debug("Récupération des capteurs de la zone: {}", zone);
        return deviceRepository.findByZoneAndType(zone, "sensor");
    }

    /**
     * Récupérer tous les actionneurs d'une zone spécifique
     */
    public List<Device> getActuatorsByZone(String zone) {
        logger.debug("Récupération des actionneurs de la zone: {}", zone);
        return deviceRepository.findByZoneAndType(zone, "actuator");
    }

    /**
     * Vérifier si un dispositif existe
     */
    public boolean deviceExists(String deviceId) {
        return deviceRepository.existsByDeviceId(deviceId);
    }

    /**
     * Récupérer les informations d'un dispositif avec ses capacités
     */
    public Map<String, Object> getDeviceInfo(String deviceId) {
        Device device = getDeviceById(deviceId);

        return Map.of(
                "deviceId", device.getDeviceId(),
                "type", device.getType(),
                "sensorType", device.getSensorType() != null ? device.getSensorType() : "",
                "zone", device.getZone(),
                "location", device.getLocation(),
                "unit", device.getUnit() != null ? device.getUnit() : "",
                "capabilities", device.getCapabilities(),
                "status", device.getStatus(),
                "registeredAt", device.getRegisteredAt().toString(),
                "lastSeen", device.getLastSeen().toString()
        );
    }

    /**
     * Récupérer une vue d'ensemble du système
     */
    public Map<String, Object> getSystemOverview() {
        logger.debug("Génération de la vue d'ensemble du système");

        long totalDevices = deviceRepository.count();
        long onlineDevices = deviceRepository.findByStatus("online").size();
        long offlineDevices = deviceRepository.findByStatus("offline").size();

        Map<String, Long> devicesByZone = getDeviceCountByZone();
        Map<String, Long> devicesByType = getDeviceCountByType();

        return Map.of(
                "totalDevices", totalDevices,
                "onlineDevices", onlineDevices,
                "offlineDevices", offlineDevices,
                "devicesByZone", devicesByZone,
                "devicesByType", devicesByType
        );
    }
}