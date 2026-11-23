package com.KernelPanic.TaskFlow.dto;

import com.KernelPanic.TaskFlow.entity.Task;

import java.time.Instant;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;

public record TaskResponse(
        Long id,
        String title,
        String description,
        List<String> tags,
        String status,
        String priority,
        String recurrence,
        LocalDate recurrenceEndDate,
        LocalDate nextOccurrenceDate,
        LocalDate dueDate,
        LocalDate plannedStartDate,
        BigDecimal estimatedHours,
        Long projectId,
        String projectName,
        Long assigneeId,
        String assigneeName,
        Long creatorId,
        String creatorName,
        Long parentTaskId,
        List<TaskChecklistItemResponse> checklist,
        Long version,
        Instant createdAt,
        Instant updatedAt
) {
    public static TaskResponse fromEntity(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getTags() == null || task.getTags().isBlank() ? List.of() : java.util.Arrays.stream(task.getTags().split(",")).filter(value -> !value.isBlank()).toList(),
                task.getStatus().name(),
                task.getPriority().name(),
                task.getRecurrence().name(),
                task.getRecurrenceEndDate(),
                task.getNextOccurrenceDate(),
                task.getDueDate(),
                task.getPlannedStartDate(),
                task.getEstimatedHours(),
                task.getProject().getId(),
                task.getProject().getName(),
                task.getAssignee() == null ? null : task.getAssignee().getId(),
                task.getAssignee() == null ? null : task.getAssignee().getName(),
                task.getCreator().getId(),
                task.getCreator().getName(),
                task.getParentTask() == null ? null : task.getParentTask().getId(),
                task.getChecklistItems().stream().map(TaskChecklistItemResponse::fromEntity).toList(),
                task.getVersion(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
