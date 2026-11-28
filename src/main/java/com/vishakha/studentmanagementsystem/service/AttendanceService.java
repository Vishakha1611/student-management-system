package com.vishakha.studentmanagementsystem.service;

import com.vishakha.studentmanagementsystem.entity.Attendance;
import com.vishakha.studentmanagementsystem.repository.AttendanceRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;

    public AttendanceService(AttendanceRepository attendanceRepository) {
        this.attendanceRepository = attendanceRepository;
    }

    // Add attendance
    public Attendance createAttendance(Attendance attendance) {
        return attendanceRepository.save(attendance);
    }

    // Get all attendance records
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    // Get attendance by ID
    public Optional<Attendance> getAttendanceById(Long id) {
        return attendanceRepository.findById(id);
    }

    // Get attendance for a student
    public List<Attendance> getAttendanceByStudent(Long studentId) {
        return attendanceRepository.findByStudentId(studentId);
    }

    // Update attendance
    public Attendance updateAttendance(Long id, Attendance updatedAttendance) {

        return attendanceRepository.findById(id)
                .map(attendance -> {

                    attendance.setStudent(updatedAttendance.getStudent());
                    attendance.setDate(updatedAttendance.getDate());
                    attendance.setPresent(updatedAttendance.isPresent());

                    return attendanceRepository.save(attendance);
                })
                .orElseThrow(() ->
                        new RuntimeException("Attendance record not found with id: " + id));
    }

    // Delete attendance
    public void deleteAttendance(Long id) {
        attendanceRepository.deleteById(id);
    }
}