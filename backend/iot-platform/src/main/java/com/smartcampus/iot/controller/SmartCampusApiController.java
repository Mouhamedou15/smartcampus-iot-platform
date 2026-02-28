package com.smartcampus.iot.controller;

import com.smartcampus.iot.dto.ApiResponse;
import com.smartcampus.iot.model.SensorData;
import com.smartcampus.iot.service.DataConsultationService;
import com.smartcampus.iot.service.DeviceDiscoveryService;
import com.smartcampus.iot.service.EventManagementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller API spécifique SmartCampus (domaine métier)
 */
@RestController
@RequestMapping("/api/smartcampus")
@CrossOrigin(origins = "*")
public class SmartCampusApiController {

    private static final Logger logger = LoggerFactory.getLogger(SmartCampusApiController.class);

    @Autowired
    private DataConsultationService dataService;

    @Autowired
    private DeviceDiscoveryService deviceService;

    @Autowired
    private EventManagementService eventService;

    /**
     * GET /api/smartcampus/dashboard - Dashboard global
     */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        logger.info("GET /api/smartcampus/dashboard");

        Map<String, Object> dashboard = new HashMap<>();

        // Vue d'ensemble des zones
        dashboard.put("zonesOverview", dataService.getAllZonesOverview());

        // Statistiques dispositifs
        dashboard.put("devicesStats", deviceService.getSystemOverview());

        // Alertes actives
        dashboard.put("activeAlerts", dataService.getActiveAlerts());

        // Derniers événements
        dashboard.put("recentEvents", eventService.getRecentEvents());

        return ResponseEntity.ok(
                ApiResponse.success("Dashboard SmartCampus", dashboard)
        );
    }

    /**
     * GET /api/smartcampus/classrooms/availability - Disponibilité salles
     */
    @GetMapping("/classrooms/availability")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getClassroomsAvailability() {
        logger.info("GET /api/smartcampus/classrooms/availability");

        Map<String, Object> availability = dataService.getCurrentZoneState("zone1");

        return ResponseEntity.ok(
                ApiResponse.success("Disponibilité des salles", availability)
        );
    }

    /**
     * GET /api/smartcampus/library/status - État bibliothèque
     */
    @GetMapping("/library/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLibraryStatus() {
        logger.info("GET /api/smartcampus/library/status");

        Map<String, Object> status = dataService.getCurrentZoneState("zone2");

        return ResponseEntity.ok(
                ApiResponse.success("État de la bibliothèque", status)
        );
    }

    /**
     * GET /api/smartcampus/parking/availability - Places parking disponibles
     */
    @GetMapping("/parking/availability")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getParkingAvailability() {
        logger.info("GET /api/smartcampus/parking/availability");

        Map<String, Object> availability = dataService.getCurrentZoneState("zone3");

        return ResponseEntity.ok(
                ApiResponse.success("Disponibilité parking", availability)
        );
    }

    /**
     * GET /api/smartcampus/alerts - Toutes les alertes actives
     */
    @GetMapping("/alerts")
    public ResponseEntity<ApiResponse<List<SensorData>>> getAlerts() {
        logger.info("GET /api/smartcampus/alerts");

        List<SensorData> alerts = dataService.getActiveAlerts();

        return ResponseEntity.ok(
                ApiResponse.success("Alertes actives du campus", alerts)
        );
    }

    /**
     * GET /api/smartcampus/health - Santé du système
     */
    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSystemHealth() {
        logger.info("GET /api/smartcampus/health");

        Map<String, Object> health = new HashMap<>();
        health.put("status", "healthy");
        health.put("devicesOnline", deviceService.getOnlineDevices().size());
        health.put("devicesOffline", deviceService.getOfflineDevices().size());
        health.put("activeAlerts", dataService.getActiveAlerts().size());
        health.put("unprocessedEvents", eventService.getUnprocessedEvents().size());

        return ResponseEntity.ok(
                ApiResponse.success("Santé du système", health)
        );
    }
}