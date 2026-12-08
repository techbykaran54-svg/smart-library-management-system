package com.example.Com.LibraryFlow.controller;

import com.example.Com.LibraryFlow.entity.BorrowRecord;
import com.example.Com.LibraryFlow.service.BorrowRecordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrow")
@CrossOrigin(origins = "*")
public class BorrowRecordController {

    private final BorrowRecordService borrowRecordService;

    public BorrowRecordController(BorrowRecordService borrowRecordService) {
        this.borrowRecordService = borrowRecordService;
    }

    @GetMapping
    public List<BorrowRecord> getAllBorrowRecords(
            @RequestParam(required = false) String studentId) {
        List<BorrowRecord> all = borrowRecordService.getAllBorrowRecords();
        if (studentId == null || studentId.isBlank()) {
            return all;
        }
        return all.stream()
                .filter(r -> studentId.equalsIgnoreCase(r.getStudentId()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> issueBook(@RequestBody BorrowRecord request) {
        try {
            BorrowRecord saved = borrowRecordService.issueBook(request);
            return ResponseEntity.ok(saved);
        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<?> returnBook(@PathVariable Long id) {
        try {
            BorrowRecord updated = borrowRecordService.returnBook(id);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.notFound().build();
        }
    }
}