package com.smartcampus.iot.controller;

import com.smartcampus.iot.dto.ApiResponse;
import com.smartcampus.iot.model.SensorData;
import com.smartcampus.iot.service.DataConsultationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Controller pour la consultation des données capteurs
 */
@RestController
@RequestMapping("/api/data")
@CrossOrigin(origins = "*")
public class DataController {

    private static final Logger logger = LoggerFactory.getLogger(DataController.class);

    @Autowired
    private DataConsultationService dataService;

    /**
     * GET /api/data/{deviceId}/latest - Dernières données d'un capteur
     */
    @GetMapping("/{deviceId}/latest")
    public ResponseEntity<ApiResponse<List<SensorData>>> getLatestData(
            @PathVariable String deviceId,
            @RequestParam(defaultValue = "10") int limit
    ) {
        logger.info("GET /api/data/{}/latest?limit={}", deviceId, limit);

        List<SensorData> data = dataService.getLatestData(deviceId, limit);

        return ResponseEntity.ok(
                ApiResponse.success("Dernières données du capteur", data)
        );
    }

    /**
     * GET /api/data/{deviceId}/last - Dernière mesure d'un capteur
     */
    @GetMapping("/{deviceId}/last")
    public ResponseEntity<ApiResponse<SensorData>> getLastMeasurement(@PathVariable String deviceId) {
        logger.info("GET /api/data/{}/last - Dernière mesure", deviceId);

        SensorData data = dataService.getLastMeasurement(deviceId);

        return ResponseEntity.ok(
                ApiResponse.success("Dernière mesure", data)
        );
    }

    /**
     * GET /api/data/{deviceId}/history - Historique sur période
     */
    @GetMapping("/{deviceId}/history")
    public ResponseEntity<ApiResponse<List<SensorData>>> getHistoricalData(
            @PathVariable String deviceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end
    ) {
        logger.info("GET /api/data/{}/history?start={}&end={}", deviceId, start, end);

        List<SensorData> data = dataService.getHistoricalData(deviceId, start, end);

        return ResponseEntity.ok(
                ApiResponse.success("Historique des données", data)
        );
    }

    /**
     * GET /api/data/zone/{zone} - Toutes les données d'une zone
     */
    @GetMapping("/zone/{zone}")
    public ResponseEntity<ApiResponse<List<SensorData>>> getDataByZone(@PathVariable String zone) {
        logger.info("GET /api/data/zone/{} - Données de la zone", zone);

        List<SensorData> data = dataService.getDataByZone(zone);

        return ResponseEntity.ok(
                ApiResponse.success("Données de la zone " + zone, data)
        );
    }

    /**
     * GET /api/data/zone/{zone}/current - État actuel d'une zone
     */
    @GetMapping("/zone/{zone}/current")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCurrentZoneState(@PathVariable String zone) {
        logger.info("GET /api/data/zone/{}/current - État actuel", zone);

        Map<String, Object> state = dataService.getCurrentZoneState(zone);

        return ResponseEntity.ok(
                ApiResponse.success("État actuel de la zone", state)
        );
    }

    /**
     * GET /api/data/overview - Vue d'ensemble de toutes les zones
     */
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllZonesOverview() {
        logger.info("GET /api/data/overview - Vue d'ensemble toutes zones");

        Map<String, Object> overview = dataService.getAllZonesOverview();

        return ResponseEntity.ok(
                ApiResponse.success("Vue d'ensemble des zones", overview)
        );
    }

    /**
     * GET /api/data/{deviceId}/average - Moyenne sur période
     */
    @GetMapping("/{deviceId}/average")
    public ResponseEntity<ApiResponse<Double>> getAverageValue(
            @PathVariable String deviceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end
    ) {
        logger.info("GET /api/data/{}/average?start={}&end={}", deviceId, start, end);

        Double average = dataService.getAverageValue(deviceId, start, end);

        return ResponseEntity.ok(
                ApiResponse.success("Valeur moyenne", average)
        );
    }

    /**
     * GET /api/data/alerts - Alertes actives
     */
    @GetMapping("/alerts")
    public ResponseEntity<ApiResponse<List<SensorData>>> getActiveAlerts() {
        logger.info("GET /api/data/alerts - Récupération alertes actives");

        List<SensorData> alerts = dataService.getActiveAlerts();

        return ResponseEntity.ok(
                ApiResponse.success("Alertes actives", alerts)
        );
    }

    /**
     * GET /api/data/status/{status} - Données par statut
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<SensorData>>> getDataByStatus(@PathVariable String status) {
        logger.info("GET /api/data/status/{}", status);

        List<SensorData> data = dataService.getDataByStatus(status);

        return ResponseEntity.ok(
                ApiResponse.success("Données avec statut " + status, data)
        );
    }
}