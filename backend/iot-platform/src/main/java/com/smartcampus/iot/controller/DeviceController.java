package com.smartcampus.iot.controller;

import com.smartcampus.iot.dto.ApiResponse;
import com.smartcampus.iot.dto.DeviceRegistrationRequest;
import com.smartcampus.iot.model.Device;
import com.smartcampus.iot.service.DeviceDiscoveryService;
import com.smartcampus.iot.service.DeviceRegistrationService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller pour la gestion des dispositifs IoT
 */
@RestController
@RequestMapping("/api/devices")
@CrossOrigin(origins = "*")
public class DeviceController {

    private static final Logger logger = LoggerFactory.getLogger(DeviceController.class);

    @Autowired
    private DeviceRegistrationService registrationService;

    @Autowired
    private DeviceDiscoveryService discoveryService;

    /**
     * GET /api/devices - Récupérer tous les dispositifs
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Device>>> getAllDevices() {
        logger.info("GET /api/devices - Récupération de tous les dispositifs");

        List<Device> devices = discoveryService.getAllDevices();

        return ResponseEntity.ok(
                ApiResponse.success("Dispositifs récupérés avec succès", devices)
        );
    }

    /**
     * GET /api/devices/{deviceId} - Récupérer un dispositif par ID
     */
    @GetMapping("/{deviceId}")
    public ResponseEntity<ApiResponse<Device>> getDeviceById(@PathVariable String deviceId) {
        logger.info("GET /api/devices/{} - Récupération dispositif", deviceId);

        Device device = discoveryService.getDeviceById(deviceId);

        return ResponseEntity.ok(
                ApiResponse.success("Dispositif récupéré", device)
        );
    }

    /**
     * GET /api/devices/zone/{zone} - Récupérer les dispositifs d'une zone
     */
    @GetMapping("/zone/{zone}")
    public ResponseEntity<ApiResponse<List<Device>>> getDevicesByZone(@PathVariable String zone) {
        logger.info("GET /api/devices/zone/{} - Récupération dispositifs", zone);

        List<Device> devices = discoveryService.getDevicesByZone(zone);

        return ResponseEntity.ok(
                ApiResponse.success("Dispositifs de la zone " + zone, devices)
        );
    }

    /**
     * GET /api/devices/type/{type} - Récupérer les dispositifs par type
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<List<Device>>> getDevicesByType(@PathVariable String type) {
        logger.info("GET /api/devices/type/{} - Récupération dispositifs", type);

        List<Device> devices = discoveryService.getDevicesByType(type);

        return ResponseEntity.ok(
                ApiResponse.success("Dispositifs de type " + type, devices)
        );
    }

    /**
     * GET /api/devices/status/online - Récupérer les dispositifs en ligne
     */
    @GetMapping("/status/online")
    public ResponseEntity<ApiResponse<List<Device>>> getOnlineDevices() {
        logger.info("GET /api/devices/status/online - Récupération dispositifs en ligne");

        List<Device> devices = discoveryService.getOnlineDevices();

        return ResponseEntity.ok(
                ApiResponse.success("Dispositifs en ligne", devices)
        );
    }

    /**
     * GET /api/devices/status/offline - Récupérer les dispositifs hors ligne
     */
    @GetMapping("/status/offline")
    public ResponseEntity<ApiResponse<List<Device>>> getOfflineDevices() {
        logger.info("GET /api/devices/status/offline - Récupération dispositifs hors ligne");

        List<Device> devices = discoveryService.getOfflineDevices();

        return ResponseEntity.ok(
                ApiResponse.success("Dispositifs hors ligne", devices)
        );
    }

    /**
     * GET /api/devices/{deviceId}/info - Récupérer les informations détaillées
     */
    @GetMapping("/{deviceId}/info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDeviceInfo(@PathVariable String deviceId) {
        logger.info("GET /api/devices/{}/info - Informations détaillées", deviceId);

        Map<String, Object> info = discoveryService.getDeviceInfo(deviceId);

        return ResponseEntity.ok(
                ApiResponse.success("Informations du dispositif", info)
        );
    }

    /**
     * GET /api/devices/stats/overview - Vue d'ensemble du système
     */
    @GetMapping("/stats/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSystemOverview() {
        logger.info("GET /api/devices/stats/overview - Vue d'ensemble système");

        Map<String, Object> overview = discoveryService.getSystemOverview();

        return ResponseEntity.ok(
                ApiResponse.success("Vue d'ensemble du système", overview)
        );
    }

    /**
     * POST /api/devices/register - Enregistrer un nouveau dispositif
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Device>> registerDevice(
            @Valid @RequestBody DeviceRegistrationRequest request
    ) {
        logger.info("POST /api/devices/register - Enregistrement dispositif: {}", request.getDeviceId());

        Device device = registrationService.registerDevice(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Dispositif enregistré avec succès", device));
    }

    /**
     * DELETE /api/devices/{deviceId} - Désactiver un dispositif
     */
    @DeleteMapping("/{deviceId}")
    public ResponseEntity<ApiResponse<Void>> unregisterDevice(@PathVariable String deviceId) {
        logger.info("DELETE /api/devices/{} - Désactivation dispositif", deviceId);

        registrationService.unregisterDevice(deviceId);

        return ResponseEntity.ok(
                ApiResponse.success("Dispositif désactivé avec succès")
        );
    }

    /**
     * PATCH /api/devices/{deviceId}/status - Mettre à jour le statut
     */
    @PatchMapping("/{deviceId}/status")
    public ResponseEntity<ApiResponse<Void>> updateDeviceStatus(
            @PathVariable String deviceId,
            @RequestParam String status
    ) {
        logger.info("PATCH /api/devices/{}/status - Mise à jour statut: {}", deviceId, status);

        registrationService.updateDeviceStatus(deviceId, status);

        return ResponseEntity.ok(
                ApiResponse.success("Statut mis à jour")
        );
    }
}