# VIXA

[Open VIXA](https://vixa-tech-news.onrender.com/) · [Swagger UI](https://vixa-tech-news.onrender.com/swagger-ui/index.html) · [Interview guide](docs/Portfolio.md) · [Postman collection](docs/Vixa.postman_collection.json)

Technology news and explainers by [Yashwanth1111111](https://github.com/Yashwanth1111111). VIXA demonstrates Java backend development through an editorial workflow. The database seeds 13 original explainers across six topics. A 14th article was published through the live editorial API. It has no external news feed. The free hosting instance can take a minute or more to wake up.

![VIXA front page](docs/home.png)

[Phone layout](docs/mobile.png) · [Tablet layout](docs/tablet.png)

## Try it

1. Open a story. Reload its permanent link or search for “solar”.
2. Choose Latest to filter by topic, date range in UTC or sort order. Trending counts current bookmarks saved in the last seven days. Newer stories win ties. The homepage omits the lead from its trending column.
3. Choose Sign in → Create a free account to try bookmarking. Use a unique password. No email verification is required. Each reader gets a separate shelf, including when several recruiters try the app.
4. An admin can open the editorial desk, manage topics, create drafts, publish, unpublish, edit and delete stories. No admin credentials are distributed with the project.

## Design

```mermaid
flowchart LR
    Browser[React and Vite] -->|HTTPS API| Security[Spring Security]
    Security --> MVC[Spring MVC controllers]
    MVC --> Accounts[Accounts service]
    MVC --> News[News repository]
    Accounts --> JDBC[Spring JDBC]
    News --> JDBC
    JDBC --> PG[(PostgreSQL 16)]
```

A single Spring Boot 3.5 service serves the compiled React client and API. Browser requests stay on one origin. Development uses a Vite proxy. No permissive cross-origin policy is needed. Java 21 records validate writes, and a central handler maps validation, conflict and missing resource errors. The application uses JDBC and explicit SQL. Only the authenticated JWT subject identifies the reader on bookmark operations.

```mermaid
erDiagram
    READERS ||--o{ BOOKMARKS : saves
    ARTICLES ||--o{ BOOKMARKS : receives
    CATEGORIES ||--o{ ARTICLES : classifies
    READERS {
        bigint id PK
        varchar email UK
        text password_hash
        text role
    }
    ARTICLES {
        bigint id PK
        bigint category_id FK
        varchar title
        varchar author
        timestamptz published_at
    }
    BOOKMARKS {
        bigint reader_id PK,FK
        bigint article_id PK,FK
        timestamptz saved_at
    }
    CATEGORIES {
        bigint id PK
        varchar name UK
    }
```

A null publication timestamp means draft. Publishing sets the timestamp once unless the story returns to draft. Category deletion is restricted while articles use it. Deleting an article removes associated bookmarks. The compound bookmark key plus ON CONFLICT prevents duplicate saves even during concurrent requests.

## Source map

| Path | Contents |
|---|---|
| src/main/java/news/vixa | Application entry, security, accounts, controllers, repository and errors |
| src/main/resources | Development and production configuration, schema and seed SQL |
| src/test/java/news/vixa | MockMvc integration tests with real PostgreSQL |
| web | React UI, API client, editorial desk, CSS, Vite and local assets |
| docs | Screenshots, image sources, Postman and portfolio notes |
| Dockerfile, compose.yaml | Container build and local stack |

## Run locally

Use Docker Compose v2. The following creates a private .env file on the first run. Preserve its password for the lifetime of the database volume.

```sh
git clone https://github.com/Yashwanth1111111/Vixa.git
cd Vixa
umask 077
if [ ! -e .env ]; then
  printf 'DB_USER=vixa\nDB_URL=jdbc:postgresql://localhost:5433/vixa\nDB_PASSWORD=%s\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 48)" > .env
fi
docker compose up --build
```

Visit http://localhost:8090. PostgreSQL listens locally on port 5433. The default dev profile initializes the schema and populates empty tables. Stop with docker compose down. The named volume retains the data.

### Separate development servers

Install JDK 21, Node 22, npm and PostgreSQL 16 or use the Compose database. Maven runs through the included wrapper.

```sh
docker compose up -d postgres
set -a
. ./.env
set +a
sh mvnw spring-boot:run
```

In another terminal run these commands. Use the URL printed by Vite.

```sh
cd web
npm ci
npm run dev
# To generate static files for deployment
npm run build
```

### Local editorial access

First register your own test account. In the local PostgreSQL console, identify that account, then grant ADMIN to its verified numeric ID. Sign in again to refresh the one-hour token.

```sh
docker compose exec postgres psql -U vixa -d vixa
```

```sql
select id, name, email, role from readers;
-- Set the psql variable to the ID of the test account you control.
\prompt 'Verified account ID: ' reader_id
update readers set role='ADMIN' where id=:'reader_id';
```

On a public instance, verify account control independently before promotion. Registration alone does not verify an email address. Never commit credentials or use a shared administrator.

## REST API

All write payloads are JSON. For protected routes use the token returned by login as an Authorization Bearer header. The full schema is available at /v3/api-docs.

| Method | Path | Access |
|---|---|---|
| GET | /health | Database probe |
| POST | /api/register | Public, name, email and password |
| POST | /api/login | Public, email and password |
| GET | /api/me | Reader profile |
| GET | /api/articles | Public, q, category ID, from, to, sort, page and size |
| GET | /api/articles/{id} | Public published detail |
| GET | /api/categories | Public list |
| GET | /api/bookmarks | Signed-in reader |
| PUT, DELETE | /api/bookmarks/{id} | Save or remove by article ID |
| GET, POST | /api/admin/articles | Admin listing with drafts or create |
| PUT, DELETE | /api/admin/articles/{id} | Admin replace or delete |
| POST | /api/admin/categories | Admin create |
| PUT, DELETE | /api/admin/categories/{id} | Admin rename or remove |

Pages start at zero and contain 6 items by default with a maximum of 30. Dates use YYYY-MM-DD. Supported sorts are latest, oldest and trending. Example query — /api/articles?q=solar&sort=latest&page=0&size=6

## Tests

Use an isolated PostgreSQL database with the original seed data. Never run this suite against production. With the development variables exported, run the following before modifying the seed catalog.

```sh
sh mvnw test
sh mvnw package
npx newman run docs/Vixa.postman_collection.json --env-var base=http://localhost:8090
```

Newman needs a running service. It creates a unique disposable reader per run. The JUnit tests use transaction rollback and PostgreSQL to exercise authentication, expired tokens, role checks, bookmark isolation, publishing, filtering, pagination and OpenAPI. Real database constraints matter here, so no mocked data store is required.

## Hosting and secrets

The Docker build compiles React, copies dist into Spring static resources, builds the JAR and runs it as a non-root user. Render tracks main. For another production instance, use a dedicated Neon database with TLS, run schema.sql followed by data.sql once, and set the variables below through the host's secret manager.

| Variable | Required value |
|---|---|
| DB_URL | PostgreSQL JDBC URL including sslmode=require for Neon |
| DB_USER, DB_PASSWORD | Dedicated database credentials |
| JWT_SECRET | Independent random signing key, generate with openssl rand -hex 48 |
| SPRING_PROFILES_ACTIVE | prod disables automatic seed and DDL |
| PORT | Supplied by Render, default 8090 |

Check /health after deployment. For changes to the schema use a reviewed migration before switching app versions. Free plan capacity and availability can change. Before accepting sensitive traffic add registration throttling, email verification, account recovery, stricter thumbnail origin control and immediate token revocation. Reader tokens in session storage must be protected from script injection. Role changes take effect for new tokens.

See [photo credits](docs/Images.md). The Manrope font license is included in web/public/assets/OFL.txt.

## Recruiter access

The catalog is public. To create a fresh, isolated demo login, run `node docs/demo-reader.mjs` using Node 22. This creates a real reader account on the live service, verifies the role and prints the login once to your terminal. Share it privately with a single reviewer. Avoid running the script in CI or recorded terminals. This version does not automatically delete accounts.

[Release checks](docs/Verification.md) · [Résumé and LinkedIn copy](docs/Portfolio.md)
