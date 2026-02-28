package com.smartcampus.iot.exception;

/**
 * Exception levée quand les données reçues sont invalides
 */
public class InvalidPayloadException extends RuntimeException {

    public InvalidPayloadException(String message) {
        super(message);
    }

    public InvalidPayloadException(String message, Throwable cause) {
        super(message, cause);
    }

    public InvalidPayloadException(String field, String reason) {
        super(String.format("Champ invalide '%s': %s", field, reason));
    }
}