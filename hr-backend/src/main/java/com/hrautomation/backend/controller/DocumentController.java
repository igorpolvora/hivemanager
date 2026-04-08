package com.hrautomation.backend.controller;

import com.hrautomation.backend.entity.Document;
import com.hrautomation.backend.repository.DocumentRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentRepository documentRepository;

    public DocumentController(DocumentRepository documentRepository) {
        this.documentRepository = documentRepository;
    }

    @GetMapping
    public List<Document> getAll() {
        return documentRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Document> getById(@PathVariable UUID id) {
        return documentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/employee/{employeeId}")
    public List<Document> getByEmployeeId(@PathVariable UUID employeeId) {
        return documentRepository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public ResponseEntity<Document> create(@Valid @RequestBody Document document) {
        document.setId(null);
        Document saved = documentRepository.save(document);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Document> update(@PathVariable UUID id, @Valid @RequestBody Document document) {
        return documentRepository.findById(id)
                .map(existing -> {
                    existing.setType(document.getType());
                    existing.setFileUrl(document.getFileUrl());
                    existing.setVerified(document.getVerified());
                    return ResponseEntity.ok(documentRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (documentRepository.existsById(id)) {
            documentRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
