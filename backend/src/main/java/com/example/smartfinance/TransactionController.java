package com.example.smartfinance;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {
    private final TransactionService service;

    public TransactionController(TransactionService service) { this.service = service; }

    @GetMapping
    public List<Transaction> getAll(@RequestParam(required = false) String search,
                                    @RequestParam(required = false) String type,
                                    @RequestParam(required = false) String status) {
        return service.findAll(search, type, status);
    }

    @GetMapping("/{id}")
    public Transaction getOne(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Transaction> create(@Valid @RequestBody Transaction transaction) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(transaction));
    }

    @PutMapping("/{id}")
    public Transaction update(@PathVariable Long id, @Valid @RequestBody Transaction transaction) {
        return service.update(id, transaction);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() { return service.summary(); }

    @GetMapping("/export")
    public ResponseEntity<String> exportCsv() {
        StringBuilder csv = new StringBuilder("id,description,category,amount,date,type,status,referenceCode\n");
        for (Transaction t : service.findAll(null, null, null)) {
            csv.append(t.getId()).append(",")
               .append(quote(t.getDescription())).append(",")
               .append(quote(t.getCategory())).append(",")
               .append(t.getAmount()).append(",")
               .append(t.getTransactionDate()).append(",")
               .append(t.getType()).append(",")
               .append(t.getStatus()).append(",")
               .append(quote(t.getReferenceCode())).append("\n");
        }
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions.csv")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(csv.toString());
    }

    private String quote(String value) {
        if (value == null) return "\"\"";
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
