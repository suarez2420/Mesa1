
package com.example.ProyectoSuarez.config;

import com.example.ProyectoSuarez.security.jwt.JwtAuthenticationFilter;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        return http

                // Configuración CORS
                .cors(Customizer.withDefaults())

                // Desactivar CSRF porque utilizamos JWT
                .csrf(csrf -> csrf.disable())

                // No guardar sesiones
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // Permitir iframe para visualización de PDF
                .headers(headers ->
                        headers.frameOptions(frame -> frame.disable())
                )

                // Permisos de rutas
                .authorizeHttpRequests(auth -> auth

                        // Permitir solicitudes OPTIONS de CORS
                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // Rutas públicas de autenticación
                        .requestMatchers("/auth/**").permitAll()

                        // Fotos y documentos
                        .requestMatchers("/fotos/**").permitAll()
                        .requestMatchers("/busqueda/**").permitAll()
                        .requestMatchers("/documentos/**").permitAll()

                        // Consultas públicas del catálogo
                        .requestMatchers(
                                HttpMethod.GET,
                                "/areas", "/areas/**",
                                "/editoriales", "/editoriales/**",
                                "/tipos", "/tipos/**"
                        ).permitAll()

                        // Roles del usuario autenticado
                        .requestMatchers("/roles/usuario/**")
                        .authenticated()

                        // Menú según rol del usuario
                        .requestMatchers(
                                HttpMethod.GET,
                                "/menu/rol/**"
                        ).authenticated()

                        // Préstamos del usuario autenticado (App Ionic)
                        .requestMatchers(
                                HttpMethod.GET,
                                "/prestamos/mis-prestamos"
                        ).authenticated()

                        // Administración de roles
                        .requestMatchers("/roles", "/roles/**")
                        .hasRole("Administrador")

                        // Administración de personas
                        .requestMatchers("/personas", "/personas/**")
                        .hasRole("Administrador")

                        // Administración de menú
                        .requestMatchers("/menu", "/menu/**")
                        .hasRole("Administrador")

                        // Administración de usuarios
                        .requestMatchers("/usuarios", "/usuarios/**")
                        .hasRole("Administrador")

                        // Administración de préstamos
                        .requestMatchers("/prestamos", "/prestamos/**")
                        .hasRole("Administrador")

                        // Administración de devoluciones
                        .requestMatchers("/devoluciones", "/devoluciones/**")
                        .hasRole("Administrador")

                        // Gestión de áreas
                        .requestMatchers("/areas", "/areas/**")
                        .hasRole("Administrador")

                        // Gestión de editoriales
                        .requestMatchers("/editoriales", "/editoriales/**")
                        .hasRole("Administrador")

                        // Gestión de tipos
                        .requestMatchers("/tipos", "/tipos/**")
                        .hasRole("Administrador")

                        // Gestión de autores
                        .requestMatchers("/autores", "/autores/**")
                        .hasRole("Administrador")

                        // Gestión de textos
                        .requestMatchers("/textos", "/textos/**")
                        .hasRole("Administrador")

                        // Ejemplares: consultas para usuarios autenticados
                        .requestMatchers(
                                HttpMethod.GET,
                                "/ejemplares",
                                "/ejemplares/**"
                        ).authenticated()

                        // Administración de ejemplares
                        .requestMatchers("/ejemplares", "/ejemplares/**")
                        .hasRole("Administrador")

                        // Cualquier otra ruta requiere autenticación
                        .anyRequest().authenticated()
                )

                // Filtro para validar JWT
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                .build();
    }

    // Encriptación de contraseñas
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Administrador de autenticación
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {

        return config.getAuthenticationManager();
    }
}
