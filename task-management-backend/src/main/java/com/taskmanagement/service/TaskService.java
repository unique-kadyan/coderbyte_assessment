package com.taskmanagement.service;

import com.taskmanagement.dto.TaskDTO;
import com.taskmanagement.entity.Task;
import com.taskmanagement.exception.TaskNotFoundException;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.security.InputSanitizer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;
    private final InputSanitizer inputSanitizer;

    public TaskDTO createTask(TaskDTO taskDTO) {
        log.info("Creating new task with title: {}", inputSanitizer.sanitizeForLog(taskDTO.getTitle()));
        taskDTO.setTitle(inputSanitizer.sanitize(taskDTO.getTitle()));
        taskDTO.setDescription(inputSanitizer.sanitize(taskDTO.getDescription()));
        Task task = taskDTO.toEntity();
        Task savedTask = taskRepository.save(task);
        log.info("Task created with ID: {}", savedTask.getId());
        return TaskDTO.fromEntity(savedTask);
    }

    @Transactional(readOnly = true)
    public TaskDTO getTaskById(Integer id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found with ID: " + id));
        return TaskDTO.fromEntity(task);
    }

    @Transactional(readOnly = true)
    public Page<TaskDTO> getAllTasks(Pageable pageable) {
        return taskRepository.findAll(pageable).map(TaskDTO::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksByCompletionStatus(Boolean isCompleted, Pageable pageable) {
        return taskRepository.findByIsCompleted(isCompleted, pageable).map(TaskDTO::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<TaskDTO> searchTasksByTitle(String title, Pageable pageable) {
        return taskRepository.findByTitleIgnoreCaseContaining(title, pageable).map(TaskDTO::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<TaskDTO> searchTasks(Boolean isCompleted, String title, Pageable pageable) {
        if (isCompleted == null) {
            return searchTasksByTitle(title, pageable);
        }
        return taskRepository.findByIsCompletedAndTitleContaining(isCompleted, title, pageable)
                .map(TaskDTO::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksByDueDateRange(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable) {
        return taskRepository.findByDueDateBetween(startDate, endDate, pageable).map(TaskDTO::fromEntity);
    }

    public TaskDTO updateTask(Integer id, TaskDTO taskDTO) {
        log.info("Updating task with ID: {}", id);
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found with ID: " + id));

        task.setTitle(inputSanitizer.sanitize(taskDTO.getTitle()));
        task.setDescription(inputSanitizer.sanitize(taskDTO.getDescription()));
        task.setIsCompleted(taskDTO.getIsCompleted());
        task.setDueDate(taskDTO.getDueDate());

        Task updatedTask = taskRepository.save(task);
        return TaskDTO.fromEntity(updatedTask);
    }

    public TaskDTO toggleTaskCompletion(Integer id) {
        log.info("Toggling completion for task ID: {}", id);
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found with ID: " + id));

        task.setIsCompleted(!task.getIsCompleted());
        Task updatedTask = taskRepository.save(task);
        return TaskDTO.fromEntity(updatedTask);
    }

    public void deleteTask(Integer id) {
        log.info("Deleting task with ID: {}", id);
        if (!taskRepository.existsById(id)) {
            throw new TaskNotFoundException("Task not found with ID: " + id);
        }
        taskRepository.deleteById(id);
    }

    public void deleteAllTasks() {
        log.warn("Deleting all tasks");
        taskRepository.deleteAll();
    }

    @Transactional(readOnly = true)
    public TaskStatisticsDTO getTaskStatistics() {
        Long totalTasks = taskRepository.count();
        Long completedTasks = taskRepository.countByIsCompleted(true);
        Long pendingTasks = taskRepository.countByIsCompleted(false);

        return TaskStatisticsDTO.builder()
                .totalTasks(totalTasks)
                .completedTasks(completedTasks)
                .pendingTasks(pendingTasks)
                .completionPercentage(totalTasks > 0 ? (completedTasks * 100.0 / totalTasks) : 0.0)
                .build();
    }
}
