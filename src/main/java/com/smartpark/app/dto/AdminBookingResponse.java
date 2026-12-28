
package com.smartpark.app.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminBookingResponse {

    private Long id;

    private String bookingReference;

    private String userName;

    private String userEmail;

    private String vehicleNumber;

    private String vehicleType;

    private String slotNumber;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private String bookingStatus;

    private BigDecimal totalAmount;
}
