package com.smartcampus.iot.mqtt;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.integration.core.MessageProducer;
import org.springframework.integration.mqtt.core.MqttPahoClientFactory;
import org.springframework.integration.mqtt.inbound.MqttPahoMessageDrivenChannelAdapter;
import org.springframework.integration.mqtt.support.DefaultPahoMessageConverter;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageHandler;
import org.springframework.stereotype.Component;

/**
 * Service pour souscrire aux topics MQTT
 */
@Component
public class MqttSubscriber {

    private static final Logger logger = LoggerFactory.getLogger(MqttSubscriber.class);

    @Value("${mqtt.client.id}")
    private String clientId;

    @Autowired
    private MqttPahoClientFactory mqttClientFactory;

    @Autowired
    private MqttMessageHandler mqttMessageHandler;

    @Autowired
    private MessageChannel mqttInputChannel; // ✅ INJECT au lieu de créer

    /**
     * Configuration de l'adaptateur pour recevoir les messages MQTT
     */
    @Bean
    public MessageProducer inbound() {
        // Topics à souscrire (avec wildcards)
        String[] topics = {
                "campus/registration/announce",           // Enregistrement dispositifs
                "campus/zone1/classroom/+/+",             // Zone 1 - Salles (tous capteurs)
                "campus/zone2/library/#",                 // Zone 2 - Bibliothèque (tous sous-topics)
                "campus/zone3/parking/#",                 // Zone 3 - Parking (tous sous-topics)
                "campus/zone3/parking/camera/detection",  // Caméra parking
                "campus/zone3/parking/barrier/state"      // État barrière
        };

        MqttPahoMessageDrivenChannelAdapter adapter =
                new MqttPahoMessageDrivenChannelAdapter(
                        clientId + "-subscriber",
                        mqttClientFactory,
                        topics
                );

        adapter.setCompletionTimeout(5000);
        adapter.setConverter(new DefaultPahoMessageConverter());
        adapter.setQos(1); // QoS 1 : Au moins une fois
        adapter.setOutputChannel(mqttInputChannel); // ✅ Utilise le canal injecté

        logger.info("MQTT Subscriber configuré pour les topics: {}", String.join(", ", topics));

        return adapter;
    }

    // ❌ SUPPRIMÉ : Cette méthode était en double avec MqttConfig.java
    // @Bean
    // public MessageChannel mqttInputChannel() {
    //     return new DirectChannel();
    // }

    /**
     * Service Activator qui traite les messages MQTT reçus
     */
    @Bean
    @ServiceActivator(inputChannel = "mqttInputChannel")
    public MessageHandler handler() {
        return message -> {
            try {
                String topic = (String) message.getHeaders().get("mqtt_receivedTopic");
                String payload = (String) message.getPayload();

                logger.debug("Message MQTT reçu - Topic: {} | Payload: {}", topic, payload);

                // Déléguer le traitement au MqttMessageHandler
                mqttMessageHandler.handleMessage(topic, payload);

            } catch (Exception e) {
                logger.error("Erreur lors du traitement du message MQTT: {}", e.getMessage(), e);
            }
        };
    }
}