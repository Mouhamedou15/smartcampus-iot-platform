package com.smartcampus.iot.repository;

import com.smartcampus.iot.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository pour l'entité Notification
 */
@Repository
public interface NotificationRepository extends MongoRepository<Notification, String> {

    /**
     * Trouver toutes les notifications d'un utilisateur
     */
    List<Notification> findByUserId(String userId);

    /**
     * Trouver les notifications non lues d'un utilisateur
     */
    List<Notification> findByUserIdAndRead(String userId, Boolean read);

    /**
     * Trouver les notifications par sévérité
     */
    List<Notification> findBySeverity(String severity);

    /**
     * Trouver les notifications dans une période
     */
    List<Notification> findBySentAtBetween(LocalDateTime start, LocalDateTime end);

    /**
     * Trouver les dernières notifications d'un utilisateur (limitées)
     */
    List<Notification> findTop20ByUserIdOrderBySentAtDesc(String userId);

    /**
     * Compter les notifications non lues d'un utilisateur
     */
    long countByUserIdAndRead(String userId, Boolean read);

    /**
     * Trouver les notifications liées à un événement
     */
    List<Notification> findByEventId(String eventId);
}