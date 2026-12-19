package news.vixa;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;
import static news.vixa.NewsController.Article;

@Repository
class NewsRepository {
    private final JdbcTemplate db;
    NewsRepository(JdbcTemplate db){this.db=db;}

    private static final String CARD="""
        select a.id,title,description,thumbnail,author,category_id,c.name as category,published_at,
          (select count(*) from bookmarks b where b.article_id=a.id
            and b.saved_at>now()-interval '7 days') as saves
        """;
    private static final String FROM=" from articles a join categories c on c.id=a.category_id ";
    private static final String LIVE=" where published_at is not null ";
    private void changed(int rows){
        if(rows==0)throw new ResponseStatusException(NOT_FOUND,"Item unavailable");
    }
    Object list(String q,Long topic,LocalDate from,LocalDate to,String sort,int page,int size){
        if(page<0||page>100000||size<1||size>30||q.length()>120||from!=null&&to!=null&&to.isBefore(from))
            throw new IllegalArgumentException();
        String order=switch(sort){
            case "latest" -> "published_at desc,a.id desc";
            case "oldest" -> "published_at,a.id";
            case "trending" -> "saves desc,published_at desc,a.id desc";
            default -> throw new IllegalArgumentException();
        };
        String where=FROM+LIVE;
        List<Object> args=new ArrayList<>();
        if(!q.isBlank()){
            where+=" and strpos(lower(concat_ws(' ',title,description,content,author)),lower(?))>0";
            args.add(q.strip());
        }
        if(topic!=null){where+=" and category_id=?";args.add(topic);}
        if(from!=null){where+=" and published_at>=?";args.add(from.atStartOfDay().atOffset(ZoneOffset.UTC));}
        if(to!=null){where+=" and published_at<?";args.add(to.plusDays(1).atStartOfDay().atOffset(ZoneOffset.UTC));}
        long total=db.queryForObject("select count(*)"+where,Long.class,args.toArray());
        args.add(size);
        args.add(page*size);
        return Map.of("total",total,"items",db.queryForList(CARD+where+" order by "+order+" limit ? offset ?",args.toArray()));
    }
    Object article(long id){
        var rows=db.queryForList(CARD+",content"+FROM+LIVE+" and a.id=?",id);
        changed(rows.size());
        return rows.getFirst();
    }
    Object desk(){return db.queryForList(CARD+",content"+FROM+" order by created_at desc,a.id desc");}
    Object categories(){return db.queryForList("select id,name from categories order by id");}
    Long category(String name){
        return db.queryForObject("insert into categories(name) values(?) returning id",Long.class,name.strip());
    }
    void rename(long id,String name){changed(db.update("update categories set name=? where id=?",name.strip(),id));}
    void deleteCategory(long id){changed(db.update("delete from categories where id=?",id));}
    Long create(Article a){
        return db.queryForObject("""
            insert into articles(title,description,content,author,thumbnail,category_id,published_at)
            values(?,?,?,?,?,?,case when ? then now() end) returning id
            """,Long.class,a.title().strip(),a.description(),a.content(),a.author(),a.thumbnail(),a.categoryId(),a.published());
    }
    void edit(long id,Article a){
        changed(db.update("""
            update articles set title=?,description=?,content=?,author=?,thumbnail=?,category_id=?,
            published_at=case when ? then coalesce(published_at,now()) end where id=?
            """,a.title().strip(),a.description(),a.content(),a.author(),a.thumbnail(),a.categoryId(),a.published(),id));
    }
    void delete(long id){changed(db.update("delete from articles where id=?",id));}
    Object bookmarks(long user){
        return db.queryForList(CARD+FROM+" join bookmarks m on m.article_id=a.id "+LIVE+
                " and m.reader_id=? order by m.saved_at desc",user);
    }
    void save(long user,long id){
        db.update("""
            insert into bookmarks(reader_id,article_id)
            select ?,id from articles where id=? and published_at is not null on conflict do nothing
            """,user,id);
    }
    void unsave(long user,long id){db.update("delete from bookmarks where reader_id=? and article_id=?",user,id);}
}
