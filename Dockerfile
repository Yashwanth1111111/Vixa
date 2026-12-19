FROM node:22-alpine AS client
WORKDIR /web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS server
WORKDIR /build
COPY pom.xml .
COPY src src
COPY --from=client /web/dist/ src/main/resources/static/
RUN mvn -B package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=server /build/target/vixa-*.jar app.jar
USER 10001
EXPOSE 8090
ENTRYPOINT ["java","-jar","app.jar"]
