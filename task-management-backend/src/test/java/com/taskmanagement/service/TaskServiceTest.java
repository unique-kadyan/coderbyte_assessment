package com.taskmanagement.service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import com.taskmanagement.dto.TaskDTO;
import com.taskmanagement.entity.Task;
import com.taskmanagement.exception.TaskNotFoundException;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.security.InputSanitizer;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private InputSanitizer inputSanitizer;

    @InjectMocks
    private TaskService taskService;

    private Task testTask;
    private TaskDTO testTaskDTO;

    @BeforeEach
    void setUp() {
        lenient().when(inputSanitizer.sanitize(anyString())).thenAnswer(invocation -> invocation.getArgument(0));
        lenient().when(inputSanitizer.sanitize(null)).thenReturn(null);
        lenient().when(inputSanitizer.sanitizeForLog(anyString())).thenAnswer(invocation -> invocation.getArgument(0));

        testTask = Task.builder()
                .id(1)
                .title("Test Task")
                .description("Test Description")
                .isCompleted(false)
                .dueDate(LocalDateTime.now().plusDays(1))
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        testTaskDTO = TaskDTO.builder()
                .id(1)
                .title("Test Task")
                .description("Test Description")
                .isCompleted(false)
                .dueDate(LocalDateTime.now().plusDays(1))
                .build();
    }

    @Test
    void testCreateTask_Success() {
        when(taskRepository.save(any(Task.class))).thenReturn(testTask);

        TaskDTO result = taskService.createTask(testTaskDTO);

        assertNotNull(result);
        assertEquals("Test Task", result.getTitle());
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    void testGetTaskById_Success() {
        when(taskRepository.findById(1)).thenReturn(Optional.of(testTask));

        TaskDTO result = taskService.getTaskById(1);

        assertNotNull(result);
        assertEquals("Test Task", result.getTitle());
        verify(taskRepository, times(1)).findById(1);
    }

    @Test
    void testGetTaskById_NotFound() {
        when(taskRepository.findById(anyInt())).thenReturn(Optional.empty());

        assertThrows(TaskNotFoundException.class, () -> taskService.getTaskById(99));
        verify(taskRepository, times(1)).findById(99);
    }

    @Test
    void testGetAllTasks_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Task> taskPage = new PageImpl<>(Collections.singletonList(testTask), pageable, 1);
        when(taskRepository.findAll(pageable)).thenReturn(taskPage);

        Page<TaskDTO> result = taskService.getAllTasks(pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(taskRepository, times(1)).findAll(pageable);
    }

    @Test
    void testUpdateTask_Success() {
        when(taskRepository.findById(1)).thenReturn(Optional.of(testTask));
        when(taskRepository.save(any(Task.class))).thenReturn(testTask);

        TaskDTO updateDTO = TaskDTO.builder()
                .title("Updated Task")
                .description("Updated Description")
                .isCompleted(false)
                .build();

        TaskDTO result = taskService.updateTask(1, updateDTO);

        assertNotNull(result);
        verify(taskRepository, times(1)).findById(1);
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    void testUpdateTask_NotFound() {
        when(taskRepository.findById(anyInt())).thenReturn(Optional.empty());

        assertThrows(TaskNotFoundException.class, () -> taskService.updateTask(99, testTaskDTO));
        verify(taskRepository, times(1)).findById(99);
    }

    @Test
    void testToggleTaskCompletion_Success() {
        when(taskRepository.findById(1)).thenReturn(Optional.of(testTask));
        when(taskRepository.save(any(Task.class))).thenReturn(testTask);

        TaskDTO result = taskService.toggleTaskCompletion(1);

        assertNotNull(result);
        verify(taskRepository, times(1)).findById(1);
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    void testToggleTaskCompletion_NotFound() {
        when(taskRepository.findById(anyInt())).thenReturn(Optional.empty());

        assertThrows(TaskNotFoundException.class, () -> taskService.toggleTaskCompletion(99));
        verify(taskRepository, times(1)).findById(99);
    }

    @Test
    void testDeleteTask_Success() {
        when(taskRepository.existsById(1)).thenReturn(true);

        taskService.deleteTask(1);

        verify(taskRepository, times(1)).existsById(1);
        verify(taskRepository, times(1)).deleteById(1);
    }

    @Test
    void testDeleteTask_NotFound() {
        when(taskRepository.existsById(anyInt())).thenReturn(false);

        assertThrows(TaskNotFoundException.class, () -> taskService.deleteTask(99));
        verify(taskRepository, times(1)).existsById(99);
    }

    @Test
    void testGetTasksByCompletionStatus_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Task> taskPage = new PageImpl<>(Collections.singletonList(testTask), pageable, 1);
        when(taskRepository.findByIsCompleted(false, pageable)).thenReturn(taskPage);

        Page<TaskDTO> result = taskService.getTasksByCompletionStatus(false, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(taskRepository, times(1)).findByIsCompleted(false, pageable);
    }

    @Test
    void testGetTaskStatistics() {
        when(taskRepository.count()).thenReturn(10L);
        when(taskRepository.countByIsCompleted(true)).thenReturn(6L);
        when(taskRepository.countByIsCompleted(false)).thenReturn(4L);

        TaskStatisticsDTO stats = taskService.getTaskStatistics();

        assertNotNull(stats);
        assertEquals(10L, stats.getTotalTasks());
        assertEquals(6L, stats.getCompletedTasks());
        assertEquals(4L, stats.getPendingTasks());
        assertEquals(60.0, stats.getCompletionPercentage());
    }
}
