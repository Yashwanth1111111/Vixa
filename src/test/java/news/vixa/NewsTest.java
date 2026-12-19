package news.vixa;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class NewsTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate db;
    @Autowired JwtEncoder encoder;

    ResultActions call(MockHttpServletRequestBuilder request,String token,Object body,int status) throws Exception {
        if(body!=null) request.contentType("application/json").content(json.writeValueAsBytes(body));
        if(token!=null) request.header("Authorization","Bearer "+token);
        return mvc.perform(request).andExpect(status().is(status));
    }
    String field(ResultActions res,String key) throws Exception {
        return json.readTree(res.andReturn().getResponse().getContentAsString()).get(key).asText();
    }
    String account(boolean admin) throws Exception {
        var email=UUID.randomUUID()+"@example.com";
        var password=UUID.randomUUID().toString();
        var data=Map.of("email",email,"password",password,"name","Tester");
        call(post("/api/register"),null,data,201);
        call(post("/api/register"),null,data,409);
        if(admin)db.update("update readers set role='ADMIN' where email=?",email);
        return field(call(post("/api/login"),null,Map.of("email",email,"password",password),200),"token");
    }
    @Test void access() throws Exception {
        call(get("/api/bookmarks"),null,null,401);
        call(get("/api/me"),"invalid",null,401);
        call(get("/api/admin/articles"),account(false),null,403);
        call(post("/api/register"),null,Map.of("email","bad"),400);
        call(post("/api/login"),null,Map.of("email","missing@example.com","password","invalid"),401);
        var claims=JwtClaimsSet.builder().issuer("vixa").subject("1").issuedAt(Instant.now().minusSeconds(900))
                .expiresAt(Instant.now().minusSeconds(300)).build();
        var expired=encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims));
        call(get("/api/me"),expired.getTokenValue(),null,401);
    }
    @Test void bookmarks() throws Exception {
        String first=account(false),second=account(false);
        call(get("/api/me"),first,null,200).andExpect(jsonPath("$.role").value("READER"))
                .andExpect(jsonPath("$.password_hash").doesNotExist());
        for(int i=0;i<2;i++) call(put("/api/bookmarks/7"),first,null,200);
        call(get("/api/bookmarks"),first,null,200).andExpect(jsonPath("$.length()").value(1));
        call(get("/api/bookmarks"),second,null,200).andExpect(jsonPath("$").isEmpty());
        call(delete("/api/bookmarks/7"),second,null,200);
        call(get("/api/articles?sort=trending"),null,null,200).andExpect(jsonPath("$.items[0].id").value(7));
        call(delete("/api/bookmarks/7"),first,null,200);
        call(get("/api/bookmarks"),first,null,200).andExpect(jsonPath("$").isEmpty());
    }
    @Test void publishing() throws Exception {
        String admin=account(true),topics="/api/admin/categories",articles="/api/admin/articles";
        String topic=field(call(post(topics),admin,Map.of("name","Test"),201),"id");
        call(put(topics+"/"+topic),admin,Map.of("name","Edited"),200);
        Map<String,Object> story=new HashMap<>(Map.of("title","SpecialReport","categoryId",Long.valueOf(topic),
            "description","summary","author","Editor","thumbnail","/photos/1.jpg","content","Body","published",false));
        String id=field(call(post(articles),admin,story,201),"id");
        call(get(articles),admin,null,200);
        call(get("/api/articles/"+id),null,null,404);
        call(get("/api/articles?q=SpecialReport"),null,null,200).andExpect(jsonPath("$.total").value(0));
        call(put("/api/bookmarks/"+id),admin,null,404);
        story.put("published",true);
        call(put(articles+"/"+id),admin,story,200);
        call(get("/api/articles/"+id),null,null,200).andExpect(jsonPath("$.category").value("Edited"));
        call(get("/api/articles?q=specialreport&category="+topic),null,null,200).andExpect(jsonPath("$.total").value(1));
        call(delete(articles+"/"+id),admin,null,200);
        call(delete(topics+"/"+topic),admin,null,200);
    }
    @Test void discovery() throws Exception {
        call(get("/api/categories"),null,null,200).andExpect(jsonPath("$.length()").value(6));
        call(get("/api/articles?size=2&page=1"),null,null,200).andExpect(jsonPath("$.items[0].id").value(3));
        call(get("/api/articles?to=2000-01-01"),null,null,200).andExpect(jsonPath("$.total").value(0));
        call(get("/api/articles?size=5000"),null,null,400);
        call(get("/api/articles?sort=unknown"),null,null,400);
        call(get("/v3/api-docs"),null,null,200);
        call(get("/health"),null,null,200);
    }
}
