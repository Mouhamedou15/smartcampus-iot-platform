package com.smartcampus.iot.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Entité représentant un événement système
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "events")
public class Event {

    @Id
    private String id;

    private String eventType; // "co2_alert", "parking_full", "library_noisy", etc.

    private String deviceId; // Dispositif à l'origine de l'événement

    private String zone; // Zone concernée

    private String location; // Localisation

    private String severity; // "info", "warning", "critical"

    private LocalDateTime timestamp; // Date/heure de l'événement

    private String description; // Description textuelle

    private Map<String, Object> metadata; // Données additionnelles (valeur, seuil, etc.)

    private Boolean processed; // Événement traité ou non
}