package com.smartpark.app.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {

    private long totalUsers;
    private long totalVehicles;
    private long totalLocations;

    private long totalSlots;
    private long availableSlots;
    private long inactiveSlots;

    private long totalBookings;
    private long confirmedBookings;
    private long cancelledBookings;

    private BigDecimal totalRevenue;
}