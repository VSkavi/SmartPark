
package com.smartpark.app.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smartpark.app.entity.*;
import com.smartpark.app.repository.*;

import com.smartpark.app.dto.VehicleResponse;
import com.smartpark.app.dto.UserProfileResponse;
import com.smartpark.app.dto.AdminBookingResponse;
import com.smartpark.app.dto.AdminPaymentResponse;
import com.smartpark.app.dto.AdminDashboardResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final ParkingLocationRepository parkingLocationRepository;
    private final ParkingSlotRepository parkingSlotRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    // Get all users
    public List<UserProfileResponse> getAllUsers() {

        return userRepository.findAll().stream()
                .map(user -> new UserProfileResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getPhoneNumber(),
                        user.getRole().getRoleName(),
                        user.isActive()))
                .toList();
    }

    // Get all vehicles
    public List<VehicleResponse> getAllVehicles() {

        return vehicleRepository.findAll().stream()
                .map(vehicle -> new VehicleResponse(
                        vehicle.getId(),
                        vehicle.getVehicleNumber(),
                        vehicle.getVehicleType(),
                        vehicle.getBrand(),
                        vehicle.getModel(),
                        vehicle.getCreatedAt()))
                .toList();
    }

    // Get all parking locations
    public List<ParkingLocation> getAllLocations() {

        return parkingLocationRepository.findAll();
    }

    // Get all parking slots
    public List<ParkingSlot> getAllSlots() {

        return parkingSlotRepository.findAll();
    }

    // Get all bookings for admin
    public List<AdminBookingResponse> getAllBookings() {

        return bookingRepository.findAll().stream()
                .map(booking -> new AdminBookingResponse(
                        booking.getId(),
                        booking.getBookingReference(),
                        booking.getUser().getName(),
                        booking.getUser().getEmail(),
                        booking.getVehicle().getVehicleNumber(),
                        booking.getVehicle().getVehicleType(),
                        booking.getParkingSlot().getSlotNumber(),
                        booking.getStartTime(),
                        booking.getEndTime(),
                        booking.getBookingStatus().name(),
                        booking.getTotalAmount()))
                .toList();
    }

    // Get all payments for admin
    public List<AdminPaymentResponse> getAllPayments() {

        return paymentRepository.findAll().stream()
                .map(payment -> new AdminPaymentResponse(
                        payment.getId(),
                        payment.getBooking().getId(),
                        payment.getBooking().getBookingReference(),
                        payment.getBooking().getUser().getName(),
                        payment.getBooking().getUser().getEmail(),
                        payment.getAmount(),
                        payment.getPaymentMethod(),
                        payment.getTransactionReference(),
                        payment.getPaymentDate(),
                        payment.getPaymentStatus().name()))
                .toList();
    }

    // Search booking using booking reference
    public List<Booking> searchBookings(String keyword) {

        return bookingRepository.findAll().stream()
                .filter(booking -> booking.getBookingReference()
                        .toLowerCase()
                        .contains(keyword.toLowerCase()))
                .toList();
    }

    // Get dashboard statistics
    public AdminDashboardResponse getDashboardStats() {

        long totalUsers = userRepository.count();
        long totalVehicles = vehicleRepository.count();
        long totalLocations = parkingLocationRepository.count();

        long totalSlots = parkingSlotRepository.count();

        long availableSlots = parkingSlotRepository.findAll()
                .stream()
                .filter(slot -> "ACTIVE".equalsIgnoreCase(slot.getSlotStatus()))
                .count();

        long inactiveSlots = parkingSlotRepository.findAll()
                .stream()
                .filter(slot -> "INACTIVE".equalsIgnoreCase(slot.getSlotStatus()))
                .count();

        long totalBookings = bookingRepository.count();

        long confirmedBookings = bookingRepository.findAll()
                .stream()
                .filter(booking -> booking.getBookingStatus()
                        == BookingStatus.CONFIRMED)
                .count();

        long cancelledBookings = bookingRepository.findAll()
                .stream()
                .filter(booking -> booking.getBookingStatus()
                        == BookingStatus.CANCELLED)
                .count();

        BigDecimal totalRevenue = paymentRepository.findAll()
                .stream()
                .filter(payment -> payment.getPaymentStatus()
                        == PaymentStatus.SUCCESS)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AdminDashboardResponse(
                totalUsers,
                totalVehicles,
                totalLocations,
                totalSlots,
                availableSlots,
                inactiveSlots,
                totalBookings,
                confirmedBookings,
                cancelledBookings,
                totalRevenue
        );
    }
}
