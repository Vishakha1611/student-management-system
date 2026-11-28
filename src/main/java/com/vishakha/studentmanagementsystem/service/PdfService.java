package com.vishakha.studentmanagementsystem.service;

import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.vishakha.studentmanagementsystem.entity.Student;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class PdfService {

    /**
     * Generate PDF for a single student
     */
    public byte[] generateStudentPdf(Student student) throws DocumentException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document();

        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            // Title
            Font titleFont = new Font(Font.FontFamily.HELVETICA, 18, Font.BOLD);
            Paragraph title = new Paragraph("Student Details Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            document.add(new Paragraph("\n"));

            // Student Information Table
            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);

            // Add header cells
            Font headerFont = new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD);
            PdfPCell headerCell1 = new PdfPCell(new Phrase("Field", headerFont));
            PdfPCell headerCell2 = new PdfPCell(new Phrase("Value", headerFont));
            headerCell1.setBackgroundColor(new com.itextpdf.text.BaseColor(200, 200, 200));
            headerCell2.setBackgroundColor(new com.itextpdf.text.BaseColor(200, 200, 200));
            table.addCell(headerCell1);
            table.addCell(headerCell2);

            // Add student data
            addTableRow(table, "ID", student.getId() != null ? student.getId().toString() : "-");
            addTableRow(table, "Name", student.getName() != null ? student.getName() : "-");
            addTableRow(table, "Email", student.getEmail() != null ? student.getEmail() : "-");
            addTableRow(table, "Course", student.getCourse() != null ? student.getCourse() : "-");
            addTableRow(table, "Score", student.getScore() != null ? student.getScore().toString() : "-");
            addTableRow(table, "Attendance", student.getAttendance() != null ? student.getAttendance() : "-");

            document.add(table);

            document.add(new Paragraph("\n"));
            document.add(new Paragraph("Generated on: " + new java.util.Date()));

        } finally {
            document.close();
        }

        return baos.toByteArray();
    }

    /**
     * Generate PDF for all students
     */
    public byte[] generateAllStudentsPdf(List<Student> students) throws DocumentException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document();

        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            // Title
            Font titleFont = new Font(Font.FontFamily.HELVETICA, 18, Font.BOLD);
            Paragraph title = new Paragraph("All Students Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            document.add(new Paragraph("\n"));

            // Students Table
            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100);

            // Add headers
            Font headerFont = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD);
            String[] headers = {"ID", "Name", "Email", "Course", "Score", "Attendance"};
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(new com.itextpdf.text.BaseColor(200, 200, 200));
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }

            // Add student rows
            for (Student student : students) {
                table.addCell(student.getId() != null ? student.getId().toString() : "-");
                table.addCell(student.getName() != null ? student.getName() : "-");
                table.addCell(student.getEmail() != null ? student.getEmail() : "-");
                table.addCell(student.getCourse() != null ? student.getCourse() : "-");
                table.addCell(student.getScore() != null ? student.getScore().toString() : "-");
                table.addCell(student.getAttendance() != null ? student.getAttendance() : "-");
            }

            document.add(table);

            document.add(new Paragraph("\n"));
            document.add(new Paragraph("Total Students: " + students.size()));
            document.add(new Paragraph("Generated on: " + new java.util.Date()));

        } finally {
            document.close();
        }

        return baos.toByteArray();
    }

    private void addTableRow(PdfPTable table, String field, String value) {
        PdfPCell fieldCell = new PdfPCell(new Phrase(field));
        PdfPCell valueCell = new PdfPCell(new Phrase(value));
        fieldCell.setBackgroundColor(new com.itextpdf.text.BaseColor(240, 240, 240));
        table.addCell(fieldCell);
        table.addCell(valueCell);
    }
}
