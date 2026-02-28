package com.smartcampus.iot.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * Entité représentant une mesure de capteur
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "sensor_data")
public class SensorData {

    @Id
    private String id;

    private String deviceId; // Référence au Device

    private Double value; // Valeur mesurée

    private String unit; // Unité (ppm, lux, dB, etc.)

    private LocalDateTime timestamp; // Date/heure de la mesure

    private String status; // "normal", "warning", "critical"

    private String zone; // Zone du capteur

    private String location; // Localisation
}