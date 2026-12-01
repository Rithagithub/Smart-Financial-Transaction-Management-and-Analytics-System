package com.example.smartfinance;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByDescriptionContainingIgnoreCaseOrReferenceCodeContainingIgnoreCase(String description, String referenceCode);
}
