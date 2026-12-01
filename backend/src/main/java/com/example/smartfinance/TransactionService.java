
package com.example.smartfinance;

import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.*;

@Service
public class TransactionService {

    private final TransactionRepository repository;

    public TransactionService(TransactionRepository repository) {
        this.repository = repository;
    }

    public List<Transaction> findAll(String search, String type, String status) {

        return repository.findAll().stream()

            .filter(t -> search == null || search.isBlank()
                || safe(t.getDescription()).toLowerCase().contains(search.toLowerCase())
                || safe(t.getReferenceCode()).toLowerCase().contains(search.toLowerCase()))

            .filter(t -> type == null || type.isBlank()
                || type.equalsIgnoreCase(safe(t.getType())))

            .filter(t -> status == null || status.isBlank()
                || status.equalsIgnoreCase(safe(t.getStatus())))

            .sorted(Comparator.comparing(
                Transaction::getTransactionDate,
                Comparator.nullsLast(Comparator.reverseOrder())
            ))

            .toList();
    }

    public Transaction findById(Long id) {

        return repository.findById(id)
            .orElseThrow(() ->
                new NoSuchElementException("Transaction not found: " + id));
    }

    public Transaction save(Transaction transaction) {

        validate(transaction);

        if (transaction.getId() == null && isPossibleDuplicate(transaction)) {
            throw new IllegalArgumentException(
                "Possible duplicate: same date, amount, type and description already exists."
            );
        }

        return repository.save(transaction);
    }

    public Transaction update(Long id, Transaction updated) {

        Transaction existing = findById(id);

        updated.setId(existing.getId());

        validate(updated);

        return repository.save(updated);
    }

    public void delete(Long id) {
        repository.delete(findById(id));
    }

    public Map<String, Object> summary() {

        List<Transaction> all = repository.findAll();

        BigDecimal income = total(all, "INCOME", "COMPLETED");
        BigDecimal expenses = total(all, "EXPENSE", "COMPLETED");

        long pending = all.stream()
            .filter(t -> "PENDING".equalsIgnoreCase(safe(t.getStatus())))
            .count();

        long completed = all.stream()
            .filter(t -> "COMPLETED".equalsIgnoreCase(safe(t.getStatus())))
            .count();

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("totalIncome", income);
        result.put("totalExpenses", expenses);
        result.put("netBalance", income.subtract(expenses));
        result.put("pendingCount", pending);
        result.put("completedCount", completed);
        result.put("transactionCount", all.size());

        return result;
    }

    private BigDecimal total(
        List<Transaction> all,
        String type,
        String status
    ) {

        return all.stream()

            .filter(t -> type.equalsIgnoreCase(safe(t.getType()))
                && status.equalsIgnoreCase(safe(t.getStatus())))

            .map(Transaction::getAmount)
            .filter(Objects::nonNull)

            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private boolean isPossibleDuplicate(Transaction candidate) {

        return repository.findAll().stream().anyMatch(t ->

            Objects.equals(t.getTransactionDate(), candidate.getTransactionDate())

            && t.getAmount() != null
            && candidate.getAmount() != null
            && t.getAmount().compareTo(candidate.getAmount()) == 0

            && Objects.equals(
                upper(t.getType()),
                upper(candidate.getType())
            )

            && Objects.equals(
                upper(t.getDescription()),
                upper(candidate.getDescription())
            )
        );
    }

    private void validate(Transaction t) {

        if (t == null) {
            throw new IllegalArgumentException("Transaction cannot be null.");
        }

        if (!Set.of("INCOME", "EXPENSE").contains(upper(t.getType()))) {
            throw new IllegalArgumentException(
                "Type must be INCOME or EXPENSE."
            );
        }

        if (!Set.of("PENDING", "COMPLETED", "FAILED").contains(upper(t.getStatus()))) {
            throw new IllegalArgumentException(
                "Status must be PENDING, COMPLETED or FAILED."
            );
        }

        if (t.getAmount() == null || t.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                "Amount must be greater than zero."
            );
        }

        t.setType(upper(t.getType()));
        t.setStatus(upper(t.getStatus()));
    }

    private String upper(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}

