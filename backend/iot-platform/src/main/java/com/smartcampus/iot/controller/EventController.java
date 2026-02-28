package com.smartcampus.iot.controller;

import com.smartcampus.iot.dto.ApiResponse;
import com.smartcampus.iot.dto.SubscriptionRequest;
import com.smartcampus.iot.model.Event;
import com.smartcampus.iot.model.Notification;
import com.smartcampus.iot.model.Subscription;
import com.smartcampus.iot.service.EventManagementService;
import com.smartcampus.iot.service.NotificationService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Controller pour la gestion des événements, souscriptions et notifications
 */
@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*")
public class EventController {

    private static final Logger logger = LoggerFactory.getLogger(EventController.class);

    @Autowired
    private EventManagementService eventService;

    @Autowired
    private NotificationService notificationService;

    // ========================================
    // ÉVÉNEMENTS
    // ========================================

    /**
     * GET /api/events - Récupérer tous les événements
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Event>>> getAllEvents() {
        logger.info("GET /api/events - Récupération tous événements");

        List<Event> events = eventService.getAllEvents();

        return ResponseEntity.ok(
                ApiResponse.success("Événements récupérés", events)
        );
    }

    /**
     * GET /api/events/recent - Derniers événements
     */
    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<Event>>> getRecentEvents() {
        logger.info("GET /api/events/recent");

        List<Event> events = eventService.getRecentEvents();

        return ResponseEntity.ok(
                ApiResponse.success("Derniers événements", events)
        );
    }

    /**
     * GET /api/events/type/{eventType} - Événements par type
     */
    @GetMapping("/type/{eventType}")
    public ResponseEntity<ApiResponse<List<Event>>> getEventsByType(@PathVariable String eventType) {
        logger.info("GET /api/events/type/{}", eventType);

        List<Event> events = eventService.getEventsByType(eventType);

        return ResponseEntity.ok(
                ApiResponse.success("Événements de type " + eventType, events)
        );
    }

    /**
     * GET /api/events/zone/{zone} - Événements d'une zone
     */
    @GetMapping("/zone/{zone}")
    public ResponseEntity<ApiResponse<List<Event>>> getEventsByZone(@PathVariable String zone) {
        logger.info("GET /api/events/zone/{}", zone);

        List<Event> events = eventService.getEventsByZone(zone);

        return ResponseEntity.ok(
                ApiResponse.success("Événements de la zone " + zone, events)
        );
    }

    /**
     * GET /api/events/severity/{severity} - Événements par sévérité
     */
    @GetMapping("/severity/{severity}")
    public ResponseEntity<ApiResponse<List<Event>>> getEventsBySeverity(@PathVariable String severity) {
        logger.info("GET /api/events/severity/{}", severity);

        List<Event> events = eventService.getEventsBySeverity(severity);

        return ResponseEntity.ok(
                ApiResponse.success("Événements avec sévérité " + severity, events)
        );
    }

    /**
     * GET /api/events/unprocessed - Événements non traités
     */
    @GetMapping("/unprocessed")
    public ResponseEntity<ApiResponse<List<Event>>> getUnprocessedEvents() {
        logger.info("GET /api/events/unprocessed");

        List<Event> events = eventService.getUnprocessedEvents();

        return ResponseEntity.ok(
                ApiResponse.success("Événements non traités", events)
        );
    }

    /**
     * GET /api/events/between - Événements sur période
     */
    @GetMapping("/between")
    public ResponseEntity<ApiResponse<List<Event>>> getEventsBetween(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end
    ) {
        logger.info("GET /api/events/between?start={}&end={}", start, end);

        List<Event> events = eventService.getEventsBetween(start, end);

        return ResponseEntity.ok(
                ApiResponse.success("Événements sur la période", events)
        );
    }

    /**
     * PATCH /api/events/{eventId}/process - Marquer comme traité
     */
    @PatchMapping("/{eventId}/process")
    public ResponseEntity<ApiResponse<Event>> markEventAsProcessed(@PathVariable String eventId) {
        logger.info("PATCH /api/events/{}/process", eventId);

        Event event = eventService.markEventAsProcessed(eventId);

        return ResponseEntity.ok(
                ApiResponse.success("Événement marqué comme traité", event)
        );
    }

    // ========================================
    // SOUSCRIPTIONS
    // ========================================

    /**
     * POST /api/events/subscriptions - Créer une souscription
     */
    @PostMapping("/subscriptions")
    public ResponseEntity<ApiResponse<Subscription>> createSubscription(
            @Valid @RequestBody SubscriptionRequest request
    ) {
        logger.info("POST /api/events/subscriptions - User: {}, Type: {}",
                request.getUserId(), request.getEventType());

        Subscription subscription = eventService.createSubscription(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Souscription créée", subscription));
    }

    /**
     * GET /api/events/subscriptions/{userId} - Souscriptions d'un utilisateur
     */
    @GetMapping("/subscriptions/{userId}")
    public ResponseEntity<ApiResponse<List<Subscription>>> getUserSubscriptions(@PathVariable String userId) {
        logger.info("GET /api/events/subscriptions/{}", userId);

        List<Subscription> subscriptions = eventService.getUserSubscriptions(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Souscriptions de l'utilisateur", subscriptions)
        );
    }

    /**
     * GET /api/events/subscriptions/{userId}/active - Souscriptions actives
     */
    @GetMapping("/subscriptions/{userId}/active")
    public ResponseEntity<ApiResponse<List<Subscription>>> getActiveUserSubscriptions(@PathVariable String userId) {
        logger.info("GET /api/events/subscriptions/{}/active", userId);

        List<Subscription> subscriptions = eventService.getActiveUserSubscriptions(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Souscriptions actives", subscriptions)
        );
    }

    /**
     * DELETE /api/events/subscriptions/{subscriptionId} - Supprimer souscription
     */
    @DeleteMapping("/subscriptions/{subscriptionId}")
    public ResponseEntity<ApiResponse<Void>> deleteSubscription(@PathVariable String subscriptionId) {
        logger.info("DELETE /api/events/subscriptions/{}", subscriptionId);

        eventService.deleteSubscription(subscriptionId);

        return ResponseEntity.ok(
                ApiResponse.success("Souscription supprimée")
        );
    }

    /**
     * PATCH /api/events/subscriptions/{subscriptionId}/toggle - Activer/Désactiver
     */
    @PatchMapping("/subscriptions/{subscriptionId}/toggle")
    public ResponseEntity<ApiResponse<Subscription>> toggleSubscription(
            @PathVariable String subscriptionId,
            @RequestParam boolean active
    ) {
        logger.info("PATCH /api/events/subscriptions/{}/toggle?active={}", subscriptionId, active);

        Subscription subscription = eventService.toggleSubscription(subscriptionId, active);

        return ResponseEntity.ok(
                ApiResponse.success("Souscription mise à jour", subscription)
        );
    }

    // ========================================
    // NOTIFICATIONS
    // ========================================

    /**
     * GET /api/events/notifications/{userId} - Notifications d'un utilisateur
     */
    @GetMapping("/notifications/{userId}")
    public ResponseEntity<ApiResponse<List<Notification>>> getUserNotifications(@PathVariable String userId) {
        logger.info("GET /api/events/notifications/{}", userId);

        List<Notification> notifications = notificationService.getUserNotifications(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Notifications de l'utilisateur", notifications)
        );
    }

    /**
     * GET /api/events/notifications/{userId}/unread - Notifications non lues
     */
    @GetMapping("/notifications/{userId}/unread")
    public ResponseEntity<ApiResponse<List<Notification>>> getUnreadNotifications(@PathVariable String userId) {
        logger.info("GET /api/events/notifications/{}/unread", userId);

        List<Notification> notifications = notificationService.getUnreadNotifications(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Notifications non lues", notifications)
        );
    }

    /**
     * GET /api/events/notifications/{userId}/recent - Dernières notifications
     */
    @GetMapping("/notifications/{userId}/recent")
    public ResponseEntity<ApiResponse<List<Notification>>> getRecentNotifications(@PathVariable String userId) {
        logger.info("GET /api/events/notifications/{}/recent", userId);

        List<Notification> notifications = notificationService.getRecentNotifications(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Dernières notifications", notifications)
        );
    }

    /**
     * GET /api/events/notifications/{userId}/count - Nombre non lues
     */
    @GetMapping("/notifications/{userId}/count")
    public ResponseEntity<ApiResponse<Long>> countUnreadNotifications(@PathVariable String userId) {
        logger.info("GET /api/events/notifications/{}/count", userId);

        long count = notificationService.countUnreadNotifications(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Nombre de notifications non lues", count)
        );
    }

    /**
     * PATCH /api/events/notifications/{notificationId}/read - Marquer comme lue
     */
    @PatchMapping("/notifications/{notificationId}/read")
    public ResponseEntity<ApiResponse<Notification>> markAsRead(@PathVariable String notificationId) {
        logger.info("PATCH /api/events/notifications/{}/read", notificationId);

        Notification notification = notificationService.markAsRead(notificationId);

        return ResponseEntity.ok(
                ApiResponse.success("Notification marquée comme lue", notification)
        );
    }

    /**
     * PATCH /api/events/notifications/{userId}/read-all - Tout marquer comme lu
     */
    @PatchMapping("/notifications/{userId}/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(@PathVariable String userId) {
        logger.info("PATCH /api/events/notifications/{}/read-all", userId);

        notificationService.markAllAsRead(userId);

        return ResponseEntity.ok(
                ApiResponse.success("Toutes les notifications marquées comme lues")
        );
    }

    /**
     * DELETE /api/events/notifications/{notificationId} - Supprimer notification
     */
    @DeleteMapping("/notifications/{notificationId}")
    public ResponseEntity<ApiResponse<Void>> deleteNotification(@PathVariable String notificationId) {
        logger.info("DELETE /api/events/notifications/{}", notificationId);

        notificationService.deleteNotification(notificationId);

        return ResponseEntity.ok(
                ApiResponse.success("Notification supprimée")
        );
    }
}