package com.spra.springrestassured.job;


import com.spra.springrestassured.job.core.JobNotFoundException;
import com.spra.springrestassured.job.core.JobRequest;
import com.spra.springrestassured.job.core.JobService;
import com.spra.springrestassured.job.core.JobType;
import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.runners.Parameterized;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;
import static io.restassured.RestAssured.given;
import static io.restassured.RestAssured.when;
import io.restassured.module.jsv.JsonSchemaValidator;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.hamcrest.Matchers.*;
import static org.springframework.boot.test.context.SpringBootTest.WebEnvironment.RANDOM_PORT;
import static org.hamcrest.Matchers.lessThan;
import java.util.concurrent.TimeUnit;

@SpringBootTest(webEnvironment = RANDOM_PORT)
@Testcontainers
class JobsControllerTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgreSQLContainer = new PostgreSQLContainer<>(
            DockerImageName.parse("postgres:latest")
    );

    @LocalServerPort
    private Integer port;

    @Autowired
    JobService jobService;

    @BeforeEach
    void setUp() {
        RestAssured.port = port;
    }

    JobRequest newJob = new JobRequest("IM analyst III", "IM analyst for critical incidents",
            JobType.FULL_TIME, java.sql.Date.valueOf("2026-01-01"),"https://hugogalb.com");

    @Test
    void shouldAddNewJobPostWithOjects(){
        given().contentType(ContentType.JSON)
                .body(newJob)
                .when()
                .post("/api/v1/jobs")
                .then()
                .statusCode(201)
                .header("Location", matchesRegex(".*/api/v1/jobs/[0-9]+$"))
                .body("id", notNullValue())
                .body("jobTitle", equalTo("IM analyst III"))
                .body("jobLink", equalTo("https://hugogalb.com"));
    }


    @Test
    void shouldAddNewJobPost(){
        given().contentType(ContentType.JSON)
                .body("""
                            {
                              "jobTitle": "Senior Backend Engineer (Java)",
                              "description": "My Company is looking for an experienced Java Backend developer.",
                              "jobType": "FULL_TIME",
                              "datePosted": "2024-03-24",
                              "jobLink": "https://mycompany.breezy.hr/p/22b17727d5f4-senior-backend-engineer-java"
                            }
                          """
                )
                .when()
                .post("/api/v1/jobs")
                .then()
                .statusCode(201)
                .header("Location", matchesRegex(".*/api/v1/jobs/[0-9]+$"))
                .body("id", notNullValue())
                .body("jobTitle", equalTo("Senior Backend Engineer (Java)"))
                .body("jobLink", equalTo("https://mycompany.breezy.hr/p/22b17727d5f4-senior-backend-engineer-java"));
    }

    @Test
    void shouldFindJobPostById(){
        when()
                .get("/api/v1/jobs/{jobId}", 10)
                .then()
                .statusCode(200)
                .body("id", equalTo(10))
                .body("jobTitle", equalTo("Speech Pathologist"))
                .body("datePosted", equalTo("2024-02-19"));
    }

    @Test
    void shouldFindAllAvailableJobPosts(){
        given()
                .queryParam("page", 2)
                .queryParam("size", 50)
                .when()
                .get("/api/v1/jobs")
                .then()
                .statusCode(200)
                .body("totalElements", equalTo(1000))
                .body("pageNumber", equalTo(2))
                .body("totalPages", equalTo(20))
                .body("isFirst", equalTo(false))
                .body("isLast", equalTo(false))
                .body("hasNext", equalTo(true))
                .body("hasPrevious", equalTo(true))
                .body("data.size()", equalTo(50));
    }

    @Test
    void shouldUpdateJobPost(){
        given().contentType(ContentType.JSON)
                .body("""
                            {
                              "jobTitle": "Electrical Engineer",
                              "description": "XYZ inc. Is looking for an experienced Electrical Engineer.",
                              "jobType": "CONTRACTOR",
                              "datePosted": "2023-09-18",
                              "jobLink": "https://xyz.bamboohr.hr/p/22b177hg675-electrical-engineer"
                            }
                          """
                )
                .when()
                .put("/api/v1/jobs/{jobId}", 3)
                .then()
                .statusCode(204);
    }

    @Test
    void shouldDeleteJobPost(){
        when()
                .delete("/api/v1/jobs/{jobId}", 50)
                .then()
                .statusCode(204);

        assertThatExceptionOfType(JobNotFoundException.class).isThrownBy(
                () -> jobService.findJobById(50L))
                .withMessage("Job with id: 50 not found!");
    }

    @Test
    void shouldRejectBadGetRequest(){
        when()
                .get("/api/v1/jobs/{jobId}",100000)
                .then()
                .statusCode(404)
                .log()
                .body()
                .body("title", equalTo("Job Not Found"))
                .body("status", equalTo(404))
                .body("timestamp",notNullValue());
    }

    @ParameterizedTest
    @ValueSource(strings = {"-1","abc","10000"})
    void shouldRejectBadGetRequest(String badJobId){
        when()
                .get("/api/v1/jobs/{jobId}",badJobId)
                .then()
                .statusCode(either(equalTo(404)).or(equalTo(400)))
                .log()
                .body()
                .body("title", anyOf(equalTo("Job Not Found"), nullValue()))
                .body("status", either(equalTo(404)).or(equalTo(400)))
                .body("timestamp",notNullValue());
    }

    @ParameterizedTest
    @CsvSource({
            "-1,    404, Job Not Found",
            "10000, 404, Job Not Found",
            "abc,   400, Bad Request"
    })
    void shouldRejectBadGetRequestWithCSV(String badJobId, int expectedStatus, String expectedTitle){
        when()
                .get("/api/v1/jobs/{jobId}",badJobId)
                .then()
                .statusCode(either(equalTo(404)).or(equalTo(400)))
                .log()
                .body()
                .body("title", anyOf(equalTo("Job Not Found"), nullValue()))
                .body("status", either(equalTo(404)).or(equalTo(400)))
                .body("timestamp",notNullValue());
    }

    @ParameterizedTest
    @CsvSource({
            "-1,    404, error-404.json",
            "10000, 404, error-404.json",
            "abc,   400, error-400.json"
    })
    void shouldRejectBadGetRequestWithCSVandSchema(String badJobId, int expectedStatus, String schemaFile){
        when()
                .get("/api/v1/jobs/{jobId}",badJobId)
                .then()
                .statusCode(either(equalTo(404)).or(equalTo(400)))
                .log()
                .body()
                .body("title", anyOf(equalTo("Job Not Found"), nullValue()))
                .body("status", either(equalTo(404)).or(equalTo(400)))
                .body("timestamp",notNullValue())
                .body(JsonSchemaValidator.matchesJsonSchemaInClasspath("schemas/" + schemaFile));
    }

    @ParameterizedTest
    @CsvSource({
            "-1,    404, error-404.json",
            "10000, 404, error-404.json",
            "abc,   400, error-400.json"
    })
    void shouldRejectBadGetRequestWithCSVandSchemaWithSLA(String badJobId, int expectedStatus, String schemaFile){
        when()
                .get("/api/v1/jobs/{jobId}",badJobId)
                .then()
                .statusCode(either(equalTo(404)).or(equalTo(400)))
                .log()
                .ifValidationFails()
                .time(lessThan(34L), TimeUnit.MILLISECONDS)
                .body("title", anyOf(equalTo("Job Not Found"), nullValue()))
                .body("status", either(equalTo(404)).or(equalTo(400)))
                .body("timestamp",notNullValue())
                .body(JsonSchemaValidator.matchesJsonSchemaInClasspath("schemas/" + schemaFile));
    }


}