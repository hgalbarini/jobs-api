# 1. Etapa de compilación (Build)
FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /app

# Copiar el Maven Wrapper y el pom.xml para descargar y cachear dependencias
COPY .mvn/ .mvn
COPY mvnw pom.xml ./
RUN ./mvnw dependency:go-offline

# Copiar el código fuente y generar el paquete JAR
COPY src ./src
RUN ./mvnw clean package -DskipTests

# 2. Etapa de ejecución (Runtime)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Copiar únicamente el ejecutable JAR
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]