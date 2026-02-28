package com.smartcampus.iot.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

/**
 * DTO pour créer une souscription à des événements
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubscriptionRequest {

    @NotBlank(message = "User ID est obligatoire")
    private String userId;

    @NotBlank(message = "Event type est obligatoire")
    private String eventType; // "co2_alert", "parking_full", "all", etc.

    private String zone; // Zone à surveiller (optionnel, null = toutes)

    private List<String> conditions; // Conditions supplémentaires

    private Boolean active; // Défaut: true
}