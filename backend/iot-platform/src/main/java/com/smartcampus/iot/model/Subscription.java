package com.smartcampus.iot.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Entité représentant une souscription utilisateur à des événements
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "subscriptions")
public class Subscription {

    @Id
    private String id;

    private String userId; // ID de l'utilisateur

    private String eventType; // Type d'événement (ex: "co2_alert", "all")

    private String zone; // Zone surveillée (optionnel, null = toutes)

    private List<String> conditions; // Conditions supplémentaires (ex: ["severity=critical"])

    private LocalDateTime createdAt; // Date de création

    private Boolean active; // Souscription active ou non
}