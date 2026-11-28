package com.vishakha.studentmanagementsystem.config;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DatabaseSequenceInitializerTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private DatabaseSequenceInitializer initializer;

    @Test
    void normalizesStudentIdsAndResetsPostgresSequence() {
        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class))).thenReturn(6);

        initializer.run();

        verify(jdbcTemplate).execute("""
                WITH numbered AS (
                    SELECT id, row_number() OVER (ORDER BY id) AS new_id
                    FROM student
                )
                UPDATE student s
                SET id = n.new_id
                FROM numbered n
                WHERE s.id = n.id
                """);
        verify(jdbcTemplate).execute("SELECT setval('student_id_seq', 6, false)");
    }
}
