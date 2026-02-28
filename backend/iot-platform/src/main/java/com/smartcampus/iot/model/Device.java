package com.smartcampus.iot.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Entité représentant un dispositif IoT (capteur ou actionneur)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "devices")
public class Device {

    @Id
    private String id; // ID MongoDB auto-généré

    private String deviceId; // ID unique du dispositif (ex: CO2_A101)

    private String type; // "sensor" ou "actuator"

    private String sensorType; // Type de capteur: "co2", "occupation", "light", etc.

    private String zone; // "zone1", "zone2", "zone3"

    private String location; // Localisation précise (ex: "ClassroomA101", "Library", "Parking")

    private String unit; // Unité de mesure (ex: "ppm", "lux", "dB")

    private List<String> capabilities; // ["read"] pour capteur, ["write"] pour actionneur

    private String status; // "online", "offline", "error"

    private LocalDateTime registeredAt; // Date d'enregistrement

    private LocalDateTime lastSeen; // Dernière activité
}