
package com.example.ProyectoSuarez.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class CorsConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        // Orígenes permitidos: computadora y aplicación móvil
        configuration.setAllowedOriginPatterns(List.of(
                "http://localhost:4200",
                "http://localhost:8100",
                "http://192.168.0.5:4200",
                "http://192.168.0.5:8100",
                "http://localhost",
                "https://localhost",
                "capacitor://localhost"
        ));

        // Métodos HTTP permitidos
        configuration.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "DELETE",
                "PATCH",
                "OPTIONS"
        ));

        // Headers permitidos
        configuration.setAllowedHeaders(List.of("*"));

        // Permitir enviar y recibir el token JWT
        configuration.setExposedHeaders(List.of("Authorization"));

        configuration.setAllowCredentials(true);

        // Tiempo de caché de la configuración CORS
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
