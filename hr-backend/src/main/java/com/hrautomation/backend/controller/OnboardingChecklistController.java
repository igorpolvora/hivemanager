package com.hrautomation.backend.controller;

import com.hrautomation.backend.entity.OnboardingChecklist;
import com.hrautomation.backend.repository.OnboardingChecklistRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/onboarding-checklist")
public class OnboardingChecklistController {

    private final OnboardingChecklistRepository checklistRepository;

    public OnboardingChecklistController(OnboardingChecklistRepository checklistRepository) {
        this.checklistRepository = checklistRepository;
    }

    @GetMapping
    public List<OnboardingChecklist> getAll() {
        return checklistRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<OnboardingChecklist> getById(@PathVariable UUID id) {
        return checklistRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/employee/{employeeId}")
    public List<OnboardingChecklist> getByEmployeeId(@PathVariable UUID employeeId) {
        return checklistRepository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public ResponseEntity<OnboardingChecklist> create(@Valid @RequestBody OnboardingChecklist checklist) {
        checklist.setId(null);
        OnboardingChecklist saved = checklistRepository.save(checklist);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<OnboardingChecklist> update(@PathVariable UUID id, @Valid @RequestBody OnboardingChecklist checklist) {
        return checklistRepository.findById(id)
                .map(existing -> {
                    existing.setStepName(checklist.getStepName());
                    existing.setCompleted(checklist.getCompleted());
                    return ResponseEntity.ok(checklistRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (checklistRepository.existsById(id)) {
            checklistRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
