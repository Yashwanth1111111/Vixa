# Demonstrating VIXA

[Website](https://vixa-tech-news.onrender.com/) · [Source](https://github.com/Yashwanth1111111/Vixa) · [API explorer](https://vixa-tech-news.onrender.com/swagger-ui/index.html)

## Suggested résumé bullets

Use these project descriptions only where you can explain the implementation and your contribution. This build used AI assistance. No traffic or speed estimates are included.

- Built a technology publishing application using React, Java 21, Spring Boot and PostgreSQL, with separate reader and editorial workflows.
- Implemented authenticated bookmarks and restricted editorial endpoints using Spring Security, BCrypt and signed JWTs.
- Designed a relational schema with foreign keys, a unique bookmark constraint and indexes for publication and category queries.
- Implemented keyword search, date and topic filters, pagination, and a trending feed based on recent saves.
- Tested the API using JUnit, MockMvc and Postman, and deployed a multi-stage Docker build on Render with Neon PostgreSQL.

## LinkedIn project entry

**VIXA | Technology News Platform**

VIXA is a full-stack Java portfolio project with a React reader experience and a protected editorial dashboard. Readers can search technology explainers, browse categories and save stories. Editors can draft, publish and update articles. The backend uses Spring Security and PostgreSQL, with automated tests for private bookmarks and publishing permissions. The public demo runs on Render and Neon.

Project link — https://vixa-tech-news.onrender.com/

Skills — Java, Spring Boot, PostgreSQL, React, Spring Security, REST APIs, Docker, JUnit

## A three-minute walkthrough

1. Show the headline and explain how the trending panel ranks recent saves. Open the latest list, search for “passkeys” and reload a story link.
2. Sign in with a reader account. Save a story, reload the bookmarks view, then remove it. Explain why the reader ID comes from the token.
3. Use a separate local admin account to create a draft. Show that it is absent from the public listing. Publish it, edit the title and show the result.
4. Open Swagger, then the integration tests. Explain why a real PostgreSQL connection catches issues a mocked repository would miss.
5. Show how the GitHub branch feeds Render and how the application connects to Neon. Do not display the environment variable values.

## Interview questions and answers

**Why one service?** Spring serves the compiled React build alongside the API. Requests use relative URLs, and a single deployment avoids cross-origin credential handling.

**Why JDBC?** The news queries combine category names, dates and a count of recent bookmarks. Spring JDBC lets the query express those relationships directly. Parameters are bound separately and sorting uses an allowlist.

**How do you prevent bookmark duplication?** PostgreSQL enforces a composite primary key for the reader and article. The insert handles conflicts without adding another row.

**What makes a draft private?** Both public detail and collection queries require a publication timestamp. The bookmark query applies the same condition, and creation requires a visible article. Spring Security separately restricts the editorial API.

**What is the JWT tradeoff?** Signed tokens let the service verify identity without a session lookup. Previously issued roles can remain valid until expiry. Immediate revocation would require a server-side check or a session version.

**How does the database survive deployment?** The container is replaceable. Neon retains the records, and the prod profile disables startup seed scripts. Schema changes need an explicit migration.

**Where could performance degrade?** Substring searches scan text and trending counts saves for matching articles. At larger scale, inspect EXPLAIN ANALYZE before introducing full-text indexing or precomputed counts.

**What did testing uncover?** Development proxy routing intercepted api.js, a stale feed could render during navigation, and the editorial list could retain a deleted article. The fixes narrowed the proxy prefix, matched results to the active route and refreshed the desk after writes.
