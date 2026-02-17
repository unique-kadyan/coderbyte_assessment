package com.taskmanagement.service;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskStatisticsDTO {
    private Long totalTasks;
    private Long completedTasks;
    private Long pendingTasks;
    private Double completionPercentage;
}
