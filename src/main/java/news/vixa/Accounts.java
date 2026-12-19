package news.vixa;

import java.time.Instant;
import java.util.Locale;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.security.Principal;
import static org.springframework.http.HttpStatus.*;

@Service
class Accounts {
    private final JdbcTemplate db;
    private final JwtEncoder encoder;
    private final BCryptPasswordEncoder hash;
    private final String dummy;
    Accounts(JdbcTemplate db, JwtEncoder encoder, BCryptPasswordEncoder hash){
        this.db=db;
        this.encoder=encoder;
        this.hash=hash;
        this.dummy=hash.encode(java.util.UUID.randomUUID().toString());
    }
    private String email(String input){return input.strip().toLowerCase(Locale.ROOT);}
    private void check(String password){
        if(password.getBytes(StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(BAD_REQUEST,"Password exceeds 72 bytes");
    }
    void register(String name,String address,String password){
        check(password);
        int count=db.update("insert into readers(name,email,password_hash) values(?,?,?) on conflict do nothing",
                name.strip(), email(address),hash.encode(password));
        if(count==0)throw new ResponseStatusException(CONFLICT,"Email already registered");
    }
    String login(String address,String password){
        check(password);
        var rows=db.queryForList("select id,password_hash,role from readers where email=?",email(address));
        if(!hash.matches(password,rows.isEmpty()?dummy:(String)rows.getFirst().get("password_hash"))||rows.isEmpty())
            throw new ResponseStatusException(UNAUTHORIZED,"Invalid email or password");
        var user=rows.getFirst();
        var now=Instant.now();
        var claims=JwtClaimsSet.builder().issuer("vixa").subject(user.get("id").toString())
                .issuedAt(now).expiresAt(now.plusSeconds(3600)).claim("scope",user.get("role")).build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
    }
    Map<String,Object> me(long id){
        return db.queryForMap("select name,email,role from readers where id=?",id);
    }
}

@RestController
@RequestMapping("/api")
class AccountController {
    record Signup(@NotBlank @Size(max=80) String name,@NotBlank @Email @Size(max=254) String email,
                  @NotBlank @Size(min=10,max=72) String password){}
    record Login(@NotBlank @Email @Size(max=254) String email,@NotBlank @Size(max=72) String password){}
    private final Accounts accounts;
    AccountController(Accounts accounts){this.accounts=accounts;}
    @PostMapping("/register") @ResponseStatus(CREATED)
    public void register(@Valid @RequestBody Signup input){
        accounts.register(input.name(),input.email(),input.password());
    }
    @PostMapping("/login")
    public Object login(@Valid @RequestBody Login input){
        return Map.of("token",accounts.login(input.email(),input.password()));
    }
    @GetMapping("/me")
    public Object me(Principal user){return accounts.me(Long.parseLong(user.getName()));}
}
