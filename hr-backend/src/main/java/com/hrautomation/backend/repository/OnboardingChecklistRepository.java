package com.hrautomation.backend.repository;

import com.hrautomation.backend.entity.OnboardingChecklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface OnboardingChecklistRepository extends JpaRepository<OnboardingChecklist, UUID> {
    List<OnboardingChecklist> findByEmployeeId(UUID employeeId);
}
