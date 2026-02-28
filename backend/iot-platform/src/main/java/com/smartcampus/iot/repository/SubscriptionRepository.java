package com.smartcampus.iot.repository;

import com.smartcampus.iot.model.Subscription;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository pour l'entité Subscription
 */
@Repository
public interface SubscriptionRepository extends MongoRepository<Subscription, String> {

    /**
     * Trouver toutes les souscriptions d'un utilisateur
     */
    List<Subscription> findByUserId(String userId);

    /**
     * Trouver les souscriptions actives d'un utilisateur
     */
    List<Subscription> findByUserIdAndActive(String userId, Boolean active);

    /**
     * Trouver toutes les souscriptions pour un type d'événement
     */
    List<Subscription> findByEventType(String eventType);

    /**
     * Trouver les souscriptions actives pour un type d'événement
     */
    List<Subscription> findByEventTypeAndActive(String eventType, Boolean active);

    /**
     * Trouver toutes les souscriptions actives
     */
    List<Subscription> findByActive(Boolean active);

    /**
     * Trouver les souscriptions d'une zone
     */
    List<Subscription> findByZone(String zone);
}