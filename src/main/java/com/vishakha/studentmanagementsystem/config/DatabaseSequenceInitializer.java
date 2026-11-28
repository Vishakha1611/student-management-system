package com.vishakha.studentmanagementsystem.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DatabaseSequenceInitializer {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseSequenceInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Bean
    public CommandLineRunner resetStudentIdSequence() {
        return args -> run();
    }

    void run() {
        jdbcTemplate.execute("""
                WITH numbered AS (
                    SELECT id, row_number() OVER (ORDER BY id) AS new_id
                    FROM student
                )
                UPDATE student s
                SET id = n.new_id
                FROM numbered n
                WHERE s.id = n.id
                """);

        Integer maxId = jdbcTemplate.queryForObject(
                "SELECT COALESCE(MAX(id), 0) FROM student",
                Integer.class
        );

        if (maxId != null) {
            jdbcTemplate.execute(
                    "SELECT setval('student_id_seq', " + maxId + ", false)"
            );
        }
    }
}
