package news.vixa;

import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Controller
class Site {
    private final JdbcTemplate db;
    Site(JdbcTemplate db){this.db=db;}
    @GetMapping("/health") @ResponseBody public Object health(){
        return Map.of("database",db.queryForObject("select 1",Integer.class));
    }
    @GetMapping("/story/{id}") public String story(){return "forward:/index.html";}
}
