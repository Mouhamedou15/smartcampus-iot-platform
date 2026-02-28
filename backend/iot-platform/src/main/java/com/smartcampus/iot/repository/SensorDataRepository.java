package com.smartcampus.iot.repository;

import com.smartcampus.iot.model.SensorData;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository pour l'entité SensorData
 */
@Repository
public interface SensorDataRepository extends MongoRepository<SensorData, String> {

    /**
     * Trouver toutes les données d'un capteur
     */
    List<SensorData> findByDeviceId(String deviceId);

    /**
     * Trouver les dernières données d'un capteur (limitées)
     */
    List<SensorData> findTop10ByDeviceIdOrderByTimestampDesc(String deviceId);

    /**
     * Trouver les données d'un capteur dans une période
     */
    List<SensorData> findByDeviceIdAndTimestampBetween(
            String deviceId,
            LocalDateTime start,
            LocalDateTime end
    );

    /**
     * Trouver toutes les données d'une zone
     */
    List<SensorData> findByZone(String zone);

    /**
     * Trouver les données avec un statut spécifique (warning, critical)
     */
    List<SensorData> findByStatus(String status);

    /**
     * Trouver la dernière mesure d'un capteur
     */
    SensorData findTopByDeviceIdOrderByTimestampDesc(String deviceId);
}