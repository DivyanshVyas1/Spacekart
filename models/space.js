/**
 * FILE OVERVIEW
 * -------------
 * This file defines the Space schema and model.
 *
 * WHAT A "SPACE" REPRESENTS:
 * - A physical storage or parking location that can be rented by others.
 * - Owned by a host (User) and contains descriptive and pricing information.
 *
 * KEY FIELDS:
 * - host: reference to the User who owns this listing.
 * - title / description: shown in cards and detail pages.
 * - type: high-level category, e.g. "storage" or "parking".
 * - address: nested object with city, state, etc. and optional lat/lng.
 * - photos: URLs used by the frontend (`SpaceCard`, `SpaceDetails`).
 * - pricing: pricing at different intervals and deposit.
 * - availability: instantBook, minBookingPeriod.
 * - status: draft vs published (only published are visible in searches).
 */

import mongoose from "mongoose";

const spaceSchema = new mongoose.Schema(
  {
    // The host (owner) of this space. Used to enforce authorization and for host dashboards.
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Short, human-friendly name of the space ("Downtown Warehouse", "Covered Parking Slot", etc.).
    title: {
      type: String
    },

    // High-level category used for filtering and navigation on the frontend.
    type: {
      type: String,
      enum: ["storage", "parking"]
    },

    // Longer description visible on the detail page.
    description: {
      type: String
    },

    // Nested address information; the location object can be used for distance calculations / maps.
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      location: {
        lat: Number,
        lng: Number
      }
    },

    // List of features/amenities (e.g. "24/7 access", "CCTV").
    features: [String],

    // List of image URLs pointing to space photos.
    photos: [String],

    // Pricing for different booking intervals plus optional deposit.
    pricing: {
      hourly: Number,
      daily: Number,
      monthly: Number,
      deposit: Number
    },

    // Availability settings control how the space can be booked.
    availability: {
      // If true, bookings can auto-confirm without manual host approval.
      instantBook: {
        type: Boolean,
        default: false
      },
      // Business rule placeholder: minimum booking period, in days or hours.
      minBookingPeriod: Number
    },

    // Publishing status controls visibility; only "published" spaces show up in public listings.
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    }
  },
  { timestamps: true } // Track createdAt & updatedAt for sorting and auditing.
);

export default mongoose.model("Space", spaceSchema);
