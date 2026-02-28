package com.smartcampus.iot.service;

import com.smartcampus.iot.dto.SubscriptionRequest;
import com.smartcampus.iot.exception.InvalidPayloadException;
import com.smartcampus.iot.model.Device;
import com.smartcampus.iot.model.Event;
import com.smartcampus.iot.model.Subscription;
import com.smartcampus.iot.repository.EventRepository;
import com.smartcampus.iot.repository.SubscriptionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service 5 : Gestion des événements et souscriptions (Pub/Sub)
 */
@Service
public class EventManagementService {

    private static final Logger logger = LoggerFactory.getLogger(EventManagementService.class);

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ActionExecutionService actionExecutionService;

    // Seuils depuis application.properties
    @Value("${threshold.co2.warning:1500}")
    private double co2WarningThreshold;

    @Value("${threshold.co2.critical:2000}")
    private double co2CriticalThreshold;

    @Value("${threshold.occupation.warning:70}")
    private double occupationWarningThreshold;

    @Value("${threshold.noise.critical:65}")
    private double noiseCriticalThreshold;

    @Value("${threshold.parking.min-available:5}")
    private int parkingMinAvailable;

    /**
     * Créer un événement générique
     */
    public Event createEvent(String eventType, String deviceId, String zone,
                             String location, String severity, String description,
                             Map<String, Object> metadata) {

        logger.info("Création événement - Type: {}, Device: {}, Severity: {}",
                eventType, deviceId, severity);

        Event event = new Event();
        event.setEventType(eventType);
        event.setDeviceId(deviceId);
        event.setZone(zone);
        event.setLocation(location);
        event.setSeverity(severity);
        event.setTimestamp(LocalDateTime.now());
        event.setDescription(description);
        event.setMetadata(metadata);
        event.setProcessed(false);

        Event savedEvent = eventRepository.save(event);
        logger.debug("Événement créé avec ID: {}", savedEvent.getId());

        // Déclencher notifications pour cet événement
        notifySubscribers(savedEvent);

        // Déclencher actions automatiques si nécessaire
        triggerAutomaticActions(savedEvent);

        return savedEvent;
    }

    /**
     * Créer un événement d'alerte CO2
     */
    public Event createCO2AlertEvent(Device device, Double co2Value) {
        String severity = co2Value > co2CriticalThreshold ? "critical" : "warning";
        String description = String.format("Niveau CO₂ élevé détecté: %.0f ppm (seuil: %.0f ppm)",
                co2Value, co2Value > co2CriticalThreshold ? co2CriticalThreshold : co2WarningThreshold);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("value", co2Value);
        metadata.put("unit", "ppm");
        metadata.put("threshold", co2Value > co2CriticalThreshold ? co2CriticalThreshold : co2WarningThreshold);

        return createEvent(
                "co2_alert",
                device.getDeviceId(),
                device.getZone(),
                device.getLocation(),
                severity,
                description,
                metadata
        );
    }

    /**
     * Créer un événement d'alerte bruit
     */
    public Event createNoiseAlertEvent(Device device, Double noiseLevel) {
        String description = String.format("Niveau de bruit élevé: %.0f dB (seuil: %.0f dB)",
                noiseLevel, noiseCriticalThreshold);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("value", noiseLevel);
        metadata.put("unit", "dB");
        metadata.put("threshold", noiseCriticalThreshold);

        return createEvent(
                "library_noisy",
                device.getDeviceId(),
                device.getZone(),
                device.getLocation(),
                "warning",
                description,
                metadata
        );
    }

    /**
     * Créer un événement d'alerte occupation
     */
    public Event createOccupationAlertEvent(Device device, Double occupationRate) {
        String description = String.format("Taux d'occupation élevé: %.0f%% (seuil: %.0f%%)",
                occupationRate, occupationWarningThreshold);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("value", occupationRate);
        metadata.put("unit", "%");
        metadata.put("threshold", occupationWarningThreshold);

        return createEvent(
                device.getZone().equals("zone2") ? "library_filling_up" : "classroom_full",
                device.getDeviceId(),
                device.getZone(),
                device.getLocation(),
                "warning",
                description,
                metadata
        );
    }

    /**
     * Créer un événement parking complet
     */
    public Event createParkingFullEvent(String deviceId, int availableSpots) {
        String description = String.format("Parking presque complet: %d places disponibles", availableSpots);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("available_spots", availableSpots);
        metadata.put("threshold", parkingMinAvailable);

        return createEvent(
                "parking_full",
                deviceId,
                "zone3",
                "Parking",
                "warning",
                description,
                metadata
        );
    }

    /**
     * Notifier tous les abonnés d'un événement
     */
    private void notifySubscribers(Event event) {
        logger.debug("Notification des abonnés pour événement: {}", event.getEventType());

        // Trouver toutes les souscriptions actives correspondantes
        List<Subscription> subscriptions = findMatchingSubscriptions(event);

        if (subscriptions.isEmpty()) {
            logger.debug("Aucun abonné pour l'événement {}", event.getEventType());
            return;
        }

        // Envoyer notification à chaque abonné
        for (Subscription subscription : subscriptions) {
            notificationService.sendNotification(subscription.getUserId(), event);
        }

        logger.info("{} notifications envoyées pour événement {}",
                subscriptions.size(), event.getEventType());
    }

    /**
     * Trouver les souscriptions correspondant à un événement
     */
    private List<Subscription> findMatchingSubscriptions(Event event) {
        // Récupérer toutes les souscriptions actives pour ce type d'événement
        List<Subscription> typeSubscriptions = subscriptionRepository
                .findByEventTypeAndActive(event.getEventType(), true);

        // Récupérer aussi les souscriptions "all" (tous événements)
        List<Subscription> allSubscriptions = subscriptionRepository
                .findByEventTypeAndActive("all", true);

        typeSubscriptions.addAll(allSubscriptions);

        // Filtrer par zone si spécifié dans la souscription
        return typeSubscriptions.stream()
                .filter(sub -> sub.getZone() == null || sub.getZone().equals(event.getZone()))
                .toList();
    }

    /**
     * Déclencher des actions automatiques selon l'événement
     */
    private void triggerAutomaticActions(Event event) {
        logger.debug("Vérification actions automatiques pour événement: {}", event.getEventType());

        switch (event.getEventType()) {
            case "co2_alert":
                // Activer ventilation automatiquement
                String classroomId = event.getLocation().replace("Classroom", "");
                actionExecutionService.activateVentilation(classroomId, 10);
                logger.info("Ventilation activée automatiquement pour {}", event.getLocation());
                break;

            case "parking_full":
                // Aucune action automatique, juste notification
                logger.debug("Parking complet, notification envoyée");
                break;

            case "library_noisy":
                // Aucune action automatique, intervention humaine requise
                logger.debug("Bibliothèque bruyante, notification superviseur");
                break;
        }

        // Marquer l'événement comme traité
        event.setProcessed(true);
        eventRepository.save(event);
    }

    // ========================================
    // GESTION DES SOUSCRIPTIONS
    // ========================================

    /**
     * Créer une nouvelle souscription
     */
    public Subscription createSubscription(SubscriptionRequest request) {
        logger.info("Création souscription - User: {}, EventType: {}",
                request.getUserId(), request.getEventType());

        // Validation
        if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
            throw new InvalidPayloadException("userId", "User ID est obligatoire");
        }

        if (request.getEventType() == null || request.getEventType().trim().isEmpty()) {
            throw new InvalidPayloadException("eventType", "Event type est obligatoire");
        }

        Subscription subscription = new Subscription();
        subscription.setUserId(request.getUserId());
        subscription.setEventType(request.getEventType());
        subscription.setZone(request.getZone());
        subscription.setConditions(request.getConditions());
        subscription.setCreatedAt(LocalDateTime.now());
        subscription.setActive(request.getActive() != null ? request.getActive() : true);

        Subscription saved = subscriptionRepository.save(subscription);
        logger.info("Souscription créée avec ID: {}", saved.getId());

        return saved;
    }

    /**
     * Récupérer toutes les souscriptions d'un utilisateur
     */
    public List<Subscription> getUserSubscriptions(String userId) {
        logger.debug("Récupération souscriptions pour user: {}", userId);
        return subscriptionRepository.findByUserId(userId);
    }

    /**
     * Récupérer les souscriptions actives d'un utilisateur
     */
    public List<Subscription> getActiveUserSubscriptions(String userId) {
        logger.debug("Récupération souscriptions actives pour user: {}", userId);
        return subscriptionRepository.findByUserIdAndActive(userId, true);
    }

    /**
     * Supprimer une souscription
     */
    public void deleteSubscription(String subscriptionId) {
        logger.info("Suppression souscription: {}", subscriptionId);

        if (!subscriptionRepository.existsById(subscriptionId)) {
            throw new InvalidPayloadException("Souscription non trouvée: " + subscriptionId);
        }

        subscriptionRepository.deleteById(subscriptionId);
        logger.info("Souscription {} supprimée", subscriptionId);
    }

    /**
     * Activer/Désactiver une souscription
     */
    public Subscription toggleSubscription(String subscriptionId, boolean active) {
        logger.info("Modification statut souscription {} -> {}", subscriptionId, active);

        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new InvalidPayloadException("Souscription non trouvée: " + subscriptionId));

        subscription.setActive(active);
        return subscriptionRepository.save(subscription);
    }

    // ========================================
    // CONSULTATION DES ÉVÉNEMENTS
    // ========================================

    /**
     * Récupérer tous les événements
     */
    public List<Event> getAllEvents() {
        logger.debug("Récupération de tous les événements");
        return eventRepository.findAll();
    }

    /**
     * Récupérer les événements par type
     */
    public List<Event> getEventsByType(String eventType) {
        logger.debug("Récupération événements de type: {}", eventType);
        return eventRepository.findByEventType(eventType);
    }

    /**
     * Récupérer les événements d'une zone
     */
    public List<Event> getEventsByZone(String zone) {
        logger.debug("Récupération événements de la zone: {}", zone);
        return eventRepository.findByZone(zone);
    }

    /**
     * Récupérer les événements par sévérité
     */
    public List<Event> getEventsBySeverity(String severity) {
        logger.debug("Récupération événements avec sévérité: {}", severity);
        return eventRepository.findBySeverity(severity);
    }

    /**
     * Récupérer les événements non traités
     */
    public List<Event> getUnprocessedEvents() {
        logger.debug("Récupération événements non traités");
        return eventRepository.findByProcessed(false);
    }

    /**
     * Récupérer les derniers événements
     */
    public List<Event> getRecentEvents() {
        logger.debug("Récupération des derniers événements");
        return eventRepository.findTop20ByOrderByTimestampDesc();
    }

    /**
     * Récupérer les événements dans une période
     */
    public List<Event> getEventsBetween(LocalDateTime start, LocalDateTime end) {
        logger.debug("Récupération événements entre {} et {}", start, end);
        return eventRepository.findByTimestampBetween(start, end);
    }

    /**
     * Marquer un événement comme traité
     */
    public Event markEventAsProcessed(String eventId) {
        logger.info("Marquage événement {} comme traité", eventId);

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new InvalidPayloadException("Événement non trouvé: " + eventId));

        event.setProcessed(true);
        return eventRepository.save(event);
    }
}