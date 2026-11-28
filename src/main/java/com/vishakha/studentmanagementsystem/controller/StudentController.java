package com.vishakha.studentmanagementsystem.controller;

import com.itextpdf.text.DocumentException;
import com.vishakha.studentmanagementsystem.entity.Student;
import com.vishakha.studentmanagementsystem.service.StudentService;
import com.vishakha.studentmanagementsystem.service.PdfService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    private final StudentService studentService;
    private final PdfService pdfService;

    public StudentController(StudentService studentService, PdfService pdfService) {
        this.studentService = studentService;
        this.pdfService = pdfService;
    }

    // Create student
    @PostMapping
    public ResponseEntity<Student> createStudent(@RequestBody Student student) {
        return ResponseEntity.ok(studentService.createStudent(student));
    }

    // Get all students
    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(studentService.getAllStudents());
    }

    // Get student by ID
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        return studentService.getStudentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Update student
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(
            @PathVariable Long id,
            @RequestBody Student student) {

        return ResponseEntity.ok(
                studentService.updateStudent(id, student)
        );
    }

    // Delete student
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Download single student details as PDF
     */
    @GetMapping("/{id}/download-pdf")
    public ResponseEntity<?> downloadStudentPdf(@PathVariable Long id) throws DocumentException {
        return studentService.getStudentById(id)
                .map(student -> {
                    try {
                        byte[] pdfBytes = pdfService.generateStudentPdf(student);
                        
                        return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION,
                                        ContentDisposition.attachment()
                                                .filename(student.getName() + "-details.pdf")
                                                .build()
                                                .toString())
                                .contentType(MediaType.APPLICATION_PDF)
                                .contentLength(pdfBytes.length)
                                .body(pdfBytes);
                    } catch (DocumentException e) {
                        return ResponseEntity.internalServerError().build();
                    }
                })
                .orElseGet(() -> ResponseEntity.<byte[]>notFound().build());
    }

    /**
     * Download all students details as PDF
     */
    @GetMapping("/download-pdf/all")
    public ResponseEntity<byte[]> downloadAllStudentsPdf() throws DocumentException {
        try {
            List<Student> students = studentService.getAllStudents();
            byte[] pdfBytes = pdfService.generateAllStudentsPdf(students);
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            ContentDisposition.attachment()
                                    .filename("all-students-report.pdf")
                                    .build()
                                    .toString())
                    .contentType(MediaType.APPLICATION_PDF)
                    .contentLength(pdfBytes.length)
                    .body(pdfBytes);
        } catch (DocumentException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
