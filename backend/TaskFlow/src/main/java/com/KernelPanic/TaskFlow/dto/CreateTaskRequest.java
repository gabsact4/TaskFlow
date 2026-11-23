package com.KernelPanic.TaskFlow.dto;

import com.KernelPanic.TaskFlow.enums.TaskPriority;
import com.KernelPanic.TaskFlow.enums.TaskRecurrence;
import com.KernelPanic.TaskFlow.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;

import java.time.LocalDate;
import java.math.BigDecimal;

public record CreateTaskRequest(
        @NotBlank @Size(max = 180) String title,
        @Size(max = 2000) String description,
        TaskStatus status,
        TaskPriority priority,
        LocalDate dueDate,
        @NotNull Long projectId,
        Long assigneeId,
        Long parentTaskId,
        TaskRecurrence recurrence,
        LocalDate recurrenceEndDate,
        LocalDate plannedStartDate,
        @DecimalMin("0.25") @DecimalMax("10000.00") BigDecimal estimatedHours,
        @Size(max = 64) String clientMutationId,
        @Size(max = 20) java.util.List<@Size(max = 30) String> tags
) {}
