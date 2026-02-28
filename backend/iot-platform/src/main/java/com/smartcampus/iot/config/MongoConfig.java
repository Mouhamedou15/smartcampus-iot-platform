package com.smartcampus.iot.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

/**
 * Configuration MongoDB
 */
@Configuration
@EnableMongoRepositories(basePackages = "com.smartcampus.iot.repository")
@EnableMongoAuditing
public class MongoConfig {

    // La configuration de connexion est dans application.properties
    // Cette classe active les fonctionnalités MongoDB avancées
}