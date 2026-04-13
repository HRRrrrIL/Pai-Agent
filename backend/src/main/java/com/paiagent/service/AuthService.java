package com.paiagent.service;

import com.paiagent.config.JwtSecretProvider;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.UUID;

@Service
public class AuthService {

    private static final String ACCESS_TOKEN_TYPE = "access";
    private static final String REFRESH_TOKEN_PREFIX = "auth:refresh:";

    @Value("${paiagent.default-username:}")
    private String defaultUsername;

    @Value("${paiagent.default-password:}")
    private String defaultPassword;

    @Autowired
    private JwtSecretProvider jwtSecretProvider;

    @Value("${paiagent.auth.access-token-expiration-minutes:120}")
    private long accessTokenExpirationMinutes;

    @Value("${paiagent.auth.refresh-token-expiration-hours:168}")
    private long refreshTokenExpirationHours;

    @Autowired
    private StringRedisTemplate stringRedisTemplate;

    public AuthTokens login(String username, String password) {
        if (defaultUsername != null && !defaultUsername.isEmpty()
            && defaultPassword != null && !defaultPassword.isEmpty()) {
            if (defaultUsername.equals(username) && defaultPassword.equals(password)) {
                return issueTokens(username);
            }
        }
        return null;
    }

    public AuthTokens refresh(String refreshToken) {
        String username = getUsernameByRefreshToken(refreshToken);
        if (username == null) {
            return null;
        }
        revokeRefreshToken(refreshToken);
        return issueTokens(username);
    }

    public void logout(String refreshToken) {
        revokeRefreshToken(refreshToken);
    }

    public boolean validateToken(String token) {
        try {
            Claims claims = parseClaims(token);
            return ACCESS_TOKEN_TYPE.equals(claims.get("tokenType"))
                    && claims.getExpiration() != null
                    && claims.getExpiration().after(new Date());
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public String getUsernameByToken(String token) {
        try {
            Claims claims = parseClaims(token);
            return ACCESS_TOKEN_TYPE.equals(claims.get("tokenType")) ? claims.getSubject() : null;
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public void revokeRefreshToken(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) return;
        stringRedisTemplate.delete(REFRESH_TOKEN_PREFIX + refreshToken);
    }

    private AuthTokens issueTokens(String username) {
        String accessToken = createAccessToken(username);
        String refreshToken = UUID.randomUUID().toString().replace("-", "");

        stringRedisTemplate.opsForValue().set(
                REFRESH_TOKEN_PREFIX + refreshToken,
                username,
                Duration.ofHours(refreshTokenExpirationHours)
        );

        return new AuthTokens(accessToken, refreshToken, username);
    }

    private String createAccessToken(String username) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(username)
                .claim("tokenType", ACCESS_TOKEN_TYPE)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(accessTokenExpirationMinutes, ChronoUnit.MINUTES)))
                .signWith(getSigningKey())
                .compact();
    }

    private String getUsernameByRefreshToken(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) return null;
        return stringRedisTemplate.opsForValue().get(REFRESH_TOKEN_PREFIX + refreshToken);
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecretProvider.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    public record AuthTokens(String accessToken, String refreshToken, String username) {}
}
