package com.smartcampus.iot.mqtt;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.integration.support.MessageBuilder;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.stereotype.Component;

/**
 * Service pour publier des messages MQTT
 */
@Component
public class MqttPublisher {

    private static final Logger logger = LoggerFactory.getLogger(MqttPublisher.class);

    @Autowired
    private MessageChannel mqttOutboundChannel;

    /**
     * Publier un message sur un topic MQTT
     *
     * @param topic Topic MQTT
     * @param payload Contenu du message (JSON string généralement)
     */
    public void publish(String topic, String payload) {
        try {
            Message<String> message = MessageBuilder
                    .withPayload(payload)
                    .setHeader("mqtt_topic", topic)
                    .build();

            mqttOutboundChannel.send(message);
            logger.debug("Message publié sur topic '{}': {}", topic, payload);

        } catch (Exception e) {
            logger.error("Erreur lors de la publication MQTT sur topic '{}': {}",
                    topic, e.getMessage(), e);
            throw new RuntimeException("Échec de publication MQTT", e);
        }
    }

    /**
     * Publier un message avec QoS spécifique
     *
     * @param topic Topic MQTT
     * @param payload Contenu du message
     * @param qos Quality of Service (0, 1, ou 2)
     */
    public void publish(String topic, String payload, int qos) {
        try {
            Message<String> message = MessageBuilder
                    .withPayload(payload)
                    .setHeader("mqtt_topic", topic)
                    .setHeader("mqtt_qos", qos)
                    .build();

            mqttOutboundChannel.send(message);
            logger.debug("Message publié sur topic '{}' (QoS {}): {}", topic, qos, payload);

        } catch (Exception e) {
            logger.error("Erreur lors de la publication MQTT sur topic '{}': {}",
                    topic, e.getMessage(), e);
            throw new RuntimeException("Échec de publication MQTT", e);
        }
    }

    /**
     * Publier un message avec retained flag
     *
     * @param topic Topic MQTT
     * @param payload Contenu du message
     * @param retained Si true, le message est conservé par le broker
     */
    public void publishRetained(String topic, String payload, boolean retained) {
        try {
            Message<String> message = MessageBuilder
                    .withPayload(payload)
                    .setHeader("mqtt_topic", topic)
                    .setHeader("mqtt_retained", retained)
                    .build();

            mqttOutboundChannel.send(message);
            logger.debug("Message publié (retained={}) sur topic '{}': {}",
                    retained, topic, payload);

        } catch (Exception e) {
            logger.error("Erreur lors de la publication MQTT sur topic '{}': {}",
                    topic, e.getMessage(), e);
            throw new RuntimeException("Échec de publication MQTT", e);
        }
    }
}