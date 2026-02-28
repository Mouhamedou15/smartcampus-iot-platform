package com.smartcampus.iot.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import java.util.Map;

/**
 * DTO pour l'exécution d'une action sur un actionneur
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActionRequest {

    @NotBlank(message = "Device ID est obligatoire")
    private String deviceId;

    @NotBlank(message = "Action est obligatoire")
    private String action; // "open", "close", "start", "stop", "on", "off"

    private Integer duration; // Durée en minutes (optionnel)

    private Integer intensity; // Intensité en % (optionnel, pour lumières/ventilation)

    private Map<String, Object> parameters; // Paramètres additionnels

    private String requestedBy; // Utilisateur ou système qui demande l'action
}