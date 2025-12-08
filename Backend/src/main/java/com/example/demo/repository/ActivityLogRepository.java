package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepository extends JpaRepository<com.example.demo.entity.ActivityLog, Long> {
}
