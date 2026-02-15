/**
 * FILE OVERVIEW
 * -------------
 * Booking controller functions.
 *
 * PURPOSE:
 * - Encapsulate all logic for creating, reading, updating, and cancelling bookings.
 * - Enforce who can see or modify a booking (renter vs host).
 * - Compute dates and amounts based on interval and space pricing.
 *
 * EXPORTED HANDLERS:
 * - createBooking: renter books a space directly.
 * - getBookings: list bookings as renter or host.
 * - getBookingById: fetch a single booking (with ownership checks).
 * - updateBooking: host updates booking status (pending/confirmed/cancelled/completed).
 * - cancelBooking: renter cancels their own booking.
 */

import Booking from "../models/booking.js";
import Space from "../models/space.js";

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const { spaceId, startDate, interval } = req.body;
    const renterId = req.user._id;

    // Get the space
    const space = await Space.findById(spaceId);
    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Space not found"
      });
    }

    // Check if space is published
    if (space.status !== "published") {
      return res.status(400).json({
        success: false,
        message: "Space is not available for booking"
      });
    }

    // Calculate end date based on interval
    const start = new Date(startDate);
    let endDate;
    let totalAmount = 0;

    switch (interval) {
      case "hourly":
        endDate = new Date(start.getTime() + 60 * 60 * 1000); // 1 hour
        totalAmount = space.pricing?.hourly || 0;
        break;
      case "daily":
      case "daywise":
        endDate = new Date(start.getTime() + 24 * 60 * 60 * 1000); // 1 day
        totalAmount = space.pricing?.daily || 0;
        break;
      case "monthly":
        endDate = new Date(start);
        endDate.setMonth(endDate.getMonth() + 1);
        totalAmount = space.pricing?.monthly || 0;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid interval"
        });
    }

    // Create booking
    const booking = await Booking.create({
      renter: renterId,
      space: spaceId,
      startDate: start,
      endDate,
      interval,
      totalAmount,
      status: space.availability?.instantBook ? "confirmed" : "pending"
    });

    // Populate space and renter details
    await booking.populate("space", "title type address photos");
    await booking.populate("renter", "name email");

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all bookings for a user (as renter or host)
export const getBookings = async (req, res) => {
  try {
    const { type } = req.query; // 'renter' or 'host'
    const userId = req.user._id;

    let bookings;

    if (type === "host") {
      // Get bookings for spaces owned by the user
      const userSpaces = await Space.find({ host: userId }).select("_id");
      const spaceIds = userSpaces.map(space => space._id);

      bookings = await Booking.find({ space: { $in: spaceIds } })
        .populate("renter", "name email phone")
        .populate("space", "title type address photos")
        .sort({ createdAt: -1 });
    } else {
      // Get bookings where user is the renter
      bookings = await Booking.find({ renter: userId })
        .populate("space", "title type address photos pricing")
        .populate("renter", "name email")
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const booking = await Booking.findById(id)
      .populate("renter", "name email phone")
      .populate("space", "title type address photos pricing host");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check if user has permission to view this booking
    const space = await Space.findById(booking.space._id);
    if (booking.renter._id.toString() !== userId.toString() && 
        space.host.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to view this booking"
      });
    }

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update booking status (for host to confirm/cancel)
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user._id;

    const booking = await Booking.findById(id).populate("space");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check if user is the host of the space
    const space = await Space.findById(booking.space._id);
    if (space.host.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the host can update booking status"
      });
    }

    // Validate status
    if (!["pending", "confirmed", "cancelled", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    booking.status = status;
    await booking.save();

    await booking.populate("renter", "name email");
    await booking.populate("space", "title type");

    res.json({
      success: true,
      message: "Booking updated successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Cancel booking (for renter)
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check if user is the renter
    if (booking.renter.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the renter can cancel this booking"
      });
    }

    // Check if booking can be cancelled
    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled"
      });
    }

    if (booking.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel a completed booking"
      });
    }

    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    await booking.save();

    await booking.populate("renter", "name email");
    await booking.populate("space", "title type");

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
