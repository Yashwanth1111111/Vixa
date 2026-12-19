package news.vixa;

import java.security.Principal;
import java.time.LocalDate;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api")
class NewsController {
    record Topic(@NotBlank @Size(max=35) String name){}
    record Article(@NotBlank @Size(max=180) String title,@NotBlank @Size(max=450) String description,
            @NotBlank @Size(max=50000) String content,@NotBlank @Size(max=80) String author,
            @NotBlank @Size(max=600) @Pattern(regexp="(/photos/[0-9]+[.]jpg|https://[^ ]+)") String thumbnail,
            @Positive long categoryId,@NotNull Boolean published){}
    private final NewsRepository news;
    NewsController(NewsRepository news){this.news=news;}
    @GetMapping("/articles")
    public Object list(@RequestParam(defaultValue="") String q,@RequestParam(required=false) Long category,
            @RequestParam(required=false) LocalDate from,@RequestParam(required=false) LocalDate to,
            @RequestParam(defaultValue="latest") String sort,@RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="6") int size){
        return news.list(q,category,from,to,sort,page,size);
    }
    @GetMapping("/articles/{id}") public Object article(@PathVariable long id){return news.article(id);}
    @GetMapping("/categories") public Object categories(){return news.categories();}
    @GetMapping("/bookmarks") public Object saved(Principal user){return news.bookmarks(Long.parseLong(user.getName()));}
    @PutMapping("/bookmarks/{id}") @Transactional
    public void save(Principal user,@PathVariable long id){
        news.article(id);
        news.save(Long.parseLong(user.getName()),id);
    }
    @DeleteMapping("/bookmarks/{id}") public void remove(Principal user,@PathVariable long id){
        news.unsave(Long.parseLong(user.getName()),id);
    }
    @GetMapping("/admin/articles") public Object desk(){return news.desk();}
    @PostMapping("/admin/articles") @ResponseStatus(HttpStatus.CREATED)
    public Object create(@Valid @RequestBody Article a){return Map.of("id",news.create(a));}
    @PutMapping("/admin/articles/{id}") public void edit(@PathVariable long id,@Valid @RequestBody Article a){news.edit(id,a);}
    @DeleteMapping("/admin/articles/{id}") public void delete(@PathVariable long id){news.delete(id);}
    @PostMapping("/admin/categories") @ResponseStatus(HttpStatus.CREATED)
    public Object createCategory(@Valid @RequestBody Topic topic){return Map.of("id",news.category(topic.name()));}
    @PutMapping("/admin/categories/{id}") public void rename(@PathVariable long id,@Valid @RequestBody Topic topic){
        news.rename(id,topic.name());
    }
    @DeleteMapping("/admin/categories/{id}") public void removeCategory(@PathVariable long id){news.deleteCategory(id);}
}
