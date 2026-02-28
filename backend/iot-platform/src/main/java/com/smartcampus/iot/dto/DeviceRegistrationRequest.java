package com.smartcampus.iot.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * DTO pour l'enregistrement d'un nouveau dispositif IoT
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeviceRegistrationRequest {

    @NotBlank(message = "Device ID est obligatoire")
    private String deviceId;

    @NotBlank(message = "Type est obligatoire (sensor ou actuator)")
    private String type;

    private String sensorType; // Type spécifique (co2, occupation, light, etc.)

    @NotBlank(message = "Zone est obligatoire")
    private String zone;

    @NotBlank(message = "Location est obligatoire")
    private String location;

    private String unit; // Unité de mesure

    @NotNull(message = "Capabilities sont obligatoires")
    private List<String> capabilities;

    private String status; // Défaut: "online"
}