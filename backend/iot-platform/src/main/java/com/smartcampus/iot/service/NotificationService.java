package com.smartcampus.iot.service;

import com.smartcampus.iot.model.Event;
import com.smartcampus.iot.model.Notification;
import com.smartcampus.iot.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service 6 : Gestion des notifications
 */
@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private NotificationRepository notificationRepository;

    /**
     * Envoyer une notification à un utilisateur basée sur un événement
     */
    public Notification sendNotification(String userId, Event event) {
        logger.info("Envoi notification à user {} pour événement {}", userId, event.getEventType());

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setEventId(event.getId());
        notification.setType(mapEventTypeToNotificationType(event.getEventType()));
        notification.setTitle(generateNotificationTitle(event));
        notification.setMessage(event.getDescription());
        notification.setSeverity(event.getSeverity());
        notification.setSentAt(LocalDateTime.now());
        notification.setRead(false);

        Notification saved = notificationRepository.save(notification);
        logger.debug("Notification créée avec ID: {}", saved.getId());

        // TODO: Ici, on pourrait ajouter l'envoi réel (email, push, SMS)
        // Pour l'instant, on stocke juste dans MongoDB

        return saved;
    }

    /**
     * Créer une notification personnalisée
     */
    public Notification createNotification(String userId, String type, String title,
                                           String message, String severity) {
        logger.info("Création notification personnalisée pour user {}", userId);

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setSeverity(severity);
        notification.setSentAt(LocalDateTime.now());
        notification.setRead(false);

        return notificationRepository.save(notification);
    }

    /**
     * Mapper le type d'événement vers un type de notification
     */
    private String mapEventTypeToNotificationType(String eventType) {
        return switch (eventType) {
            case "co2_alert", "parking_full", "library_noisy" -> "alert";
            case "library_filling_up", "classroom_full" -> "warning";
            default -> "info";
        };
    }

    /**
     * Générer un titre de notification selon l'événement
     */
    private String generateNotificationTitle(Event event) {
        return switch (event.getEventType()) {
            case "co2_alert" -> "⚠️ Alerte CO₂ - " + event.getLocation();
            case "parking_full" -> "🚗 Parking Presque Complet";
            case "library_noisy" -> "🔊 Bibliothèque Bruyante";
            case "library_filling_up" -> "📚 Bibliothèque Se Remplit";
            case "classroom_full" -> "🏫 Salle Complète - " + event.getLocation();
            default -> "ℹ️ Notification SmartCampus";
        };
    }

    /**
     * Récupérer toutes les notifications d'un utilisateur
     */
    public List<Notification> getUserNotifications(String userId) {
        logger.debug("Récupération notifications pour user: {}", userId);
        return notificationRepository.findByUserId(userId);
    }

    /**
     * Récupérer les notifications non lues d'un utilisateur
     */
    public List<Notification> getUnreadNotifications(String userId) {
        logger.debug("Récupération notifications non lues pour user: {}", userId);
        return notificationRepository.findByUserIdAndRead(userId, false);
    }

    /**
     * Récupérer les dernières notifications d'un utilisateur
     */
    public List<Notification> getRecentNotifications(String userId) {
        logger.debug("Récupération dernières notifications pour user: {}", userId);
        return notificationRepository.findTop20ByUserIdOrderBySentAtDesc(userId);
    }

    /**
     * Compter les notifications non lues
     */
    public long countUnreadNotifications(String userId) {
        logger.debug("Comptage notifications non lues pour user: {}", userId);
        return notificationRepository.countByUserIdAndRead(userId, false);
    }

    /**
     * Marquer une notification comme lue
     */
    public Notification markAsRead(String notificationId) {
        logger.info("Marquage notification {} comme lue", notificationId);

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification non trouvée: " + notificationId));

        if (!notification.getRead()) {
            notification.setRead(true);
            notification.setReadAt(LocalDateTime.now());
            return notificationRepository.save(notification);
        }

        return notification;
    }

    /**
     * Marquer toutes les notifications d'un utilisateur comme lues
     */
    public void markAllAsRead(String userId) {
        logger.info("Marquage de toutes les notifications comme lues pour user: {}", userId);

        List<Notification> unreadNotifications = getUnreadNotifications(userId);

        for (Notification notification : unreadNotifications) {
            notification.setRead(true);
            notification.setReadAt(LocalDateTime.now());
        }

        notificationRepository.saveAll(unreadNotifications);
        logger.info("{} notifications marquées comme lues", unreadNotifications.size());
    }

    /**
     * Supprimer une notification
     */
    public void deleteNotification(String notificationId) {
        logger.info("Suppression notification: {}", notificationId);

        if (!notificationRepository.existsById(notificationId)) {
            throw new RuntimeException("Notification non trouvée: " + notificationId);
        }

        notificationRepository.deleteById(notificationId);
        logger.info("Notification {} supprimée", notificationId);
    }

    /**
     * Supprimer toutes les notifications lues d'un utilisateur
     */
    public void deleteReadNotifications(String userId) {
        logger.info("Suppression notifications lues pour user: {}", userId);

        List<Notification> readNotifications = notificationRepository.findByUserIdAndRead(userId, true);
        notificationRepository.deleteAll(readNotifications);

        logger.info("{} notifications supprimées", readNotifications.size());
    }

    /**
     * Récupérer les notifications par sévérité
     */
    public List<Notification> getNotificationsBySeverity(String severity) {
        logger.debug("Récupération notifications avec sévérité: {}", severity);
        return notificationRepository.findBySeverity(severity);
    }

    /**
     * Récupérer les notifications dans une période
     */
    public List<Notification> getNotificationsBetween(LocalDateTime start, LocalDateTime end) {
        logger.debug("Récupération notifications entre {} et {}", start, end);
        return notificationRepository.findBySentAtBetween(start, end);
    }

    /**
     * Récupérer les notifications liées à un événement
     */
    public List<Notification> getNotificationsByEvent(String eventId) {
        logger.debug("Récupération notifications pour événement: {}", eventId);
        return notificationRepository.findByEventId(eventId);
    }
}