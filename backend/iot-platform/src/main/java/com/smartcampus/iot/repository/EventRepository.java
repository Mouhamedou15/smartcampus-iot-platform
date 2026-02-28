package com.smartcampus.iot.repository;

import com.smartcampus.iot.model.Event;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository pour l'entité Event
 */
@Repository
public interface EventRepository extends MongoRepository<Event, String> {

    /**
     * Trouver tous les événements par type
     */
    List<Event> findByEventType(String eventType);

    /**
     * Trouver tous les événements d'une zone
     */
    List<Event> findByZone(String zone);

    /**
     * Trouver tous les événements par sévérité
     */
    List<Event> findBySeverity(String severity);

    /**
     * Trouver les événements non traités
     */
    List<Event> findByProcessed(Boolean processed);

    /**
     * Trouver les événements dans une période
     */
    List<Event> findByTimestampBetween(LocalDateTime start, LocalDateTime end);

    /**
     * Trouver les derniers événements (limité)
     */
    List<Event> findTop20ByOrderByTimestampDesc();

    /**
     * Trouver les événements d'un dispositif
     */
    List<Event> findByDeviceId(String deviceId);
}