/**
 * FILE OVERVIEW
 * -------------
 * Defines the Booking schema and model.
 *
 * WHAT A "BOOKING" REPRESENTS:
 * - A confirmed or pending reservation of a Space by a renter.
 * - Result of:
 *   - Direct booking from the space detail page, or
 *   - Accepting an offer on a proposal.
 *
 * KEY FIELDS:
 * - renter: user who will use the space.
 * - space: the space being booked.
 * - startDate / endDate: time window of the booking.
 * - interval: pricing interval (hourly, daily, monthly, etc.).
 * - totalAmount: amount to be paid for the booking period.
 * - status: lifecycle of the booking (pending/confirmed/cancelled/completed).
 * - paymentStatus: simple representation of payment state.
 */

import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    // The renter who is reserving the space.
    renter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    // The space being booked.
    space: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Space",
      required: true
    },
    // Start date/time of the booking.
    startDate: {
      type: Date,
      required: true
    },
    // End date/time of the booking.
    endDate: {
      type: Date,
      required: true
    },
    // Interval used to derive pricing (must match one of the configured options).
    interval: {
      type: String,
      enum: ["hourly", "daily", "monthly", "daywise"],
      required: true
    },
    // Total amount the renter should pay for this booking.
    totalAmount: {
      type: Number,
      required: true
    },
    // High-level state of the booking lifecycle.
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending"
    },
    // Simple payment tracking flag; real apps might link to Payment documents.
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending"
    }
  },
  { timestamps: true } // Track createdAt & updatedAt.
);

export default mongoose.model("Booking", bookingSchema);
