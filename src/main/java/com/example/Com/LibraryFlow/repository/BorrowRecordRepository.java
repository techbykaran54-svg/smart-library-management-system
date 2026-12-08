    package com.example.Com.LibraryFlow.repository;

    import com.example.Com.LibraryFlow.entity.BorrowRecord;
    import org.springframework.data.jpa.repository.JpaRepository;

    public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {

    }