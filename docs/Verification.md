# Release checks

The GitHub repository was empty at kickoff. There was no prior application code, historical credential exposure in this repository or supplied résumé to audit. The delivered application uses Java 21, Spring Boot 3.5.16, Spring JDBC, the OAuth resource-server JWT libraries, Spring Security, PostgreSQL 16, React, Vite, Lucide and springdoc.

| Check | Observed result |
|---|---|
| Maven package on JDK 21 with PostgreSQL | Four tests passed |
| React production build | Completed |
| PostgreSQL initialization | Six categories and thirteen stories, then one live publication |
| Render Docker build | Service reached live state on main |
| Postman collection via Newman | 17 requests, 20 assertions passed locally and on Render |
| Chromium at 1440×1000, 820×1024 and 390×844 | Front page images loaded without horizontal overflow |
| Reader workflow | Search, pagination, topic filter, permanent URL reload, registration, automatic login, save, reload, removal and sign-out passed |
| Local administrator in Chromium | Category creation, draft, publication and removal passed |
| Hosted API | Reader denied editorial access, temporary test editor published story 14, verified public visibility, editor returned to reader role |
| Documentation | OpenAPI JSON and Swagger UI entry responded over HTTPS |

The screenshots reflect the initial seeded edition. The UI was tested with emulated viewport sizes, not physical devices. The tests cover critical paths and are not a penetration test. Sample content is original and the public service stores data. Do not use production as a sandbox for destructive testing.

Future work includes automatic schema migrations, login throttling, an accessible custom confirmation dialog, email verification and opt-in newsletter delivery. No Redis, scheduler, third-party news feed or newsletter service is required for this version.
