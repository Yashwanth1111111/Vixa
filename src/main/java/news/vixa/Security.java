package news.vixa;

import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import static org.springframework.security.config.Customizer.withDefaults;

@Configuration
class Security {
    @Bean SecretKey signingKey(@Value("${vixa.secret}") String secret) {
        if (secret.length()<32) throw new IllegalStateException("Use at least 32 random bytes");
        return new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8),"HmacSHA256");
    }
    @Bean JwtEncoder encoder(SecretKey key) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }
    @Bean JwtDecoder decoder(SecretKey key) {
        var decoder=NimbusJwtDecoder.withSecretKey(key).build();
        decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer("vixa"));
        return decoder;
    }
    @Bean BCryptPasswordEncoder passwords(){return new BCryptPasswordEncoder(11);}

    @Bean SecurityFilterChain routes(HttpSecurity http) throws Exception {
        // Same origin only. No session cookies or automatic browser credentials.
        return http.csrf(c->c.disable()).cors(c->c.disable())
            .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .headers(h->h.referrerPolicy(p->p.policy(ReferrerPolicy.NO_REFERRER))
                .contentSecurityPolicy(p->p.policyDirectives("default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")))
            .authorizeHttpRequests(a->a
                .requestMatchers("/api/admin/**").hasAuthority("SCOPE_ADMIN")
                .requestMatchers("/api/me","/api/bookmarks/**").authenticated()
                .requestMatchers(HttpMethod.POST,"/api/login","/api/register").permitAll()
                .requestMatchers(HttpMethod.GET,"/","/index.html","/assets/**","/photos/**","/story/*",
                    "/api/articles","/api/articles/*","/api/categories","/health","/swagger-ui/**",
                    "/swagger-ui.html","/v3/api-docs/**","/robots.txt","/sitemap.xml").permitAll()
                .requestMatchers("/error").permitAll().anyRequest().denyAll())
            .oauth2ResourceServer(o->o.jwt(withDefaults())).build();
    }
}
