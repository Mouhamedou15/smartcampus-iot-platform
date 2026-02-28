package com.smartcampus.iot.controller;

import com.smartcampus.iot.dto.ActionRequest;
import com.smartcampus.iot.dto.ApiResponse;
import com.smartcampus.iot.service.ActionExecutionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller pour l'exécution d'actions sur les actionneurs
 */
@RestController
@RequestMapping("/api/actions")
@CrossOrigin(origins = "*")
public class ActionController {

    private static final Logger logger = LoggerFactory.getLogger(ActionController.class);

    @Autowired
    private ActionExecutionService actionService;

    /**
     * POST /api/actions/execute - Exécuter une action générique
     */
    @PostMapping("/execute")
    public ResponseEntity<ApiResponse<Map<String, Object>>> executeAction(
            @Valid @RequestBody ActionRequest request
    ) {
        logger.info("POST /api/actions/execute - Device: {}, Action: {}",
                request.getDeviceId(), request.getAction());

        Map<String, Object> result = actionService.executeAction(request);

        return ResponseEntity.ok(
                ApiResponse.success("Action exécutée avec succès", result)
        );
    }

    /**
     * POST /api/actions/ventilation - Activer ventilation
     */
    @PostMapping("/ventilation")
    public ResponseEntity<ApiResponse<Void>> activateVentilation(
            @RequestParam String classroomId,
            @RequestParam(defaultValue = "10") int duration
    ) {
        logger.info("POST /api/actions/ventilation - Salle: {}, Durée: {}min", classroomId, duration);

        actionService.activateVentilation(classroomId, duration);

        return ResponseEntity.ok(
                ApiResponse.success("Ventilation activée pour " + duration + " minutes")
        );
    }

    /**
     * POST /api/actions/lights - Contrôler lumières
     */
    @PostMapping("/lights")
    public ResponseEntity<ApiResponse<Void>> controlLights(
            @RequestParam String classroomId,
            @RequestParam String action,
            @RequestParam(required = false) Integer intensity
    ) {
        logger.info("POST /api/actions/lights - Salle: {}, Action: {}", classroomId, action);

        actionService.controlLights(classroomId, action, intensity);

        return ResponseEntity.ok(
                ApiResponse.success("Commande lumières envoyée")
        );
    }

    /**
     * POST /api/actions/barrier/open - Ouvrir barrière parking
     */
    @PostMapping("/barrier/open")
    public ResponseEntity<ApiResponse<Void>> openBarrier(@RequestParam(required = false) String vehicleId) {
        logger.info("POST /api/actions/barrier/open - Véhicule: {}", vehicleId);

        ActionRequest request = new ActionRequest();
        request.setDeviceId("BARRIER_PARKING");
        request.setAction("open");
        request.setRequestedBy("manual");

        actionService.executeAction(request);

        return ResponseEntity.ok(
                ApiResponse.success("Barrière ouverte")
        );
    }

    /**
     * POST /api/actions/barrier/close - Fermer barrière parking
     */
    @PostMapping("/barrier/close")
    public ResponseEntity<ApiResponse<Void>> closeBarrier() {
        logger.info("POST /api/actions/barrier/close");

        actionService.closeBarrier();

        return ResponseEntity.ok(
                ApiResponse.success("Barrière fermée")
        );
    }
}