package com.smartcampus.iot.repository;

import com.smartcampus.iot.model.Device;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository pour l'entité Device
 */
@Repository
public interface DeviceRepository extends MongoRepository<Device, String> {

    /**
     * Trouver un dispositif par son deviceId unique
     */
    Optional<Device> findByDeviceId(String deviceId);

    /**
     * Trouver tous les dispositifs d'une zone
     */
    List<Device> findByZone(String zone);

    /**
     * Trouver tous les dispositifs par type (sensor/actuator)
     */
    List<Device> findByType(String type);

    /**
     * Trouver tous les dispositifs par zone et type
     */
    List<Device> findByZoneAndType(String zone, String type);

    /**
     * Trouver tous les dispositifs en ligne
     */
    List<Device> findByStatus(String status);

    /**
     * Vérifier si un deviceId existe déjà
     */
    boolean existsByDeviceId(String deviceId);
}