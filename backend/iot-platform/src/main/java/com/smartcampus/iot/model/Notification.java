package com.smartcampus.iot.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * Entité représentant une notification envoyée à un utilisateur
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "notifications")
public class Notification {

    @Id
    private String id;

    private String userId; // Destinataire

    private String eventId; // Référence à l'événement source

    private String type; // "alert", "info", "warning"

    private String title; // Titre de la notification

    private String message; // Message complet

    private String severity; // "info", "warning", "critical"

    private LocalDateTime sentAt; // Date d'envoi

    private Boolean read; // Lu ou non

    private LocalDateTime readAt; // Date de lecture (si lu)
}