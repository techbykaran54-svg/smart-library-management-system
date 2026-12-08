package com.example.Com.LibraryFlow.service;

import com.example.Com.LibraryFlow.entity.Book;
import com.example.Com.LibraryFlow.entity.BorrowRecord;
import com.example.Com.LibraryFlow.repository.BookRepository;
import com.example.Com.LibraryFlow.repository.BorrowRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class BorrowRecordService {

    private final BorrowRecordRepository borrowRecordRepository;
    private final BookRepository bookRepository;

    public BorrowRecordService(BorrowRecordRepository borrowRecordRepository,
                               BookRepository bookRepository) {
        this.borrowRecordRepository = borrowRecordRepository;
        this.bookRepository = bookRepository;
    }

    public List<BorrowRecord> getAllBorrowRecords() {
        return borrowRecordRepository.findAll();
    }

    @Transactional
    public BorrowRecord issueBook(BorrowRecord request) {
        Book book = bookRepository.findByTitle(request.getBookTitle()).orElse(null);

        if (book != null) {
            if (book.getAvailableCopies() <= 0) {
                throw new IllegalStateException("Book out of stock hai");
            }
            book.setAvailableCopies(book.getAvailableCopies() - 1);
            bookRepository.save(book);
        }

        if (request.getIssueDate() == null || request.getIssueDate().isBlank()) {
            request.setIssueDate(LocalDate.now().toString());
        }
        request.setStatus("Issued");

        return borrowRecordRepository.save(request);
    }

    @Transactional
    public BorrowRecord returnBook(Long id) {
        BorrowRecord record = borrowRecordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Borrow record nahi mila: " + id));

        if (!"Returned".equalsIgnoreCase(record.getStatus())) {
            record.setStatus("Returned");
            borrowRecordRepository.save(record);

            Book book = bookRepository.findByTitle(record.getBookTitle()).orElse(null);
            if (book != null) {
                int updatedCopies = Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1);
                book.setAvailableCopies(updatedCopies);
                bookRepository.save(book);
            }
        }

        return record;
    }
}