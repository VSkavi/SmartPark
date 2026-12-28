
package com.smartpark.app.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.smartpark.app.entity.BookingStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {

    private Long id;

    private String bookingReference;

    private Long vehicleId;

    private Long parkingSlotId;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private BookingStatus bookingStatus;

    private BigDecimal totalAmount;
}
