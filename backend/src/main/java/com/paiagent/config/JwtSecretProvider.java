package com.paiagent.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.Set;

@Component
public class JwtSecretProvider {

    private static final Set<String> WEAK_JWT_SECRETS = Set.of(
            "secret", "password", "123456", "jwt-secret", "your-secret-key", "default-secret"
    );

    private final Environment environment;
    private final String configuredSecret;
    private final boolean devtoolsRestartEnabled;

    private volatile String effectiveSecret;

    public JwtSecretProvider(
            Environment environment,
            @Value("${paiagent.auth.jwt-secret:}") String configuredSecret,
            @Value("${spring.devtools.restart.enabled:false}") boolean devtoolsRestartEnabled
    ) {
        this.environment = environment;
        this.configuredSecret = configuredSecret == null ? "" : configuredSecret.trim();
        this.devtoolsRestartEnabled = devtoolsRestartEnabled;
    }

    public String getSecret() {
        if (effectiveSecret == null) {
            synchronized (this) {
                if (effectiveSecret == null) {
                    resolveSecret();
                }
            }
        }
        return effectiveSecret;
    }

    private void resolveSecret() {
        if (!configuredSecret.isEmpty() && !WEAK_JWT_SECRETS.contains(configuredSecret)) {
            effectiveSecret = configuredSecret;
            return;
        }

        if (isLikelyLocalDevelopment()) {
            byte[] secretBytes = new byte[48];
            new SecureRandom().nextBytes(secretBytes);
            effectiveSecret = Base64.getUrlEncoder().withoutPadding().encodeToString(secretBytes);
            return;
        }

        effectiveSecret = configuredSecret;
    }

    private boolean isLikelyLocalDevelopment() {
        String[] activeProfiles = environment.getActiveProfiles();
        boolean productionProfileActive = Arrays.stream(activeProfiles)
                .map(String::toLowerCase)
                .anyMatch(profile -> profile.equals("prod") || profile.equals("production"));
        if (productionProfileActive) {
            return false;
        }
        return devtoolsRestartEnabled || activeProfiles.length == 0;
    }
}
