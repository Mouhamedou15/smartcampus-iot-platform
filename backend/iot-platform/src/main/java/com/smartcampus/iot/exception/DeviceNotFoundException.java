package com.smartcampus.iot.exception;

/**
 * Exception levée quand un dispositif n'est pas trouvé
 */
public class DeviceNotFoundException extends RuntimeException {

    public DeviceNotFoundException(String deviceId) {
        super("Dispositif non trouvé avec l'ID: " + deviceId);
    }

    public DeviceNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}