package com.taskmanagement.repository;

import com.taskmanagement.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Integer> {

    Page<Task> findAll(Pageable pageable);

    List<Task> findByIsCompleted(Boolean isCompleted);

    Page<Task> findByIsCompleted(Boolean isCompleted, Pageable pageable);

    Page<Task> findByTitleIgnoreCaseContaining(String title, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.dueDate BETWEEN :startDate AND :endDate ORDER BY t.dueDate ASC")
    Page<Task> findByDueDateBetween(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable
    );

    // combined filter: status + case-insensitive title search
    @Query("SELECT t FROM Task t WHERE t.isCompleted = :isCompleted AND LOWER(t.title) LIKE LOWER(CONCAT('%', :title, '%')) ORDER BY t.createdAt DESC")
    Page<Task> findByIsCompletedAndTitleContaining(
            @Param("isCompleted") Boolean isCompleted,
            @Param("title") String title,
            Pageable pageable
    );

    Long countByIsCompleted(Boolean isCompleted);
}
