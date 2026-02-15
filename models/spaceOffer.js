/**
 * FILE OVERVIEW
 * -------------
 * Defines the SpaceOffer schema and model.
 *
 * WHAT A "SPACE OFFER" REPRESENTS:
 * - A host saying "I can satisfy your requirement with THIS space".
 * - Links one Proposal (demand) to one Space (supply).
 *
 * KEY FIELDS:
 * - proposal: which requirement this offer responds to.
 * - space: the concrete space the host is offering.
 * - host: which user is making the offer (owner of the space).
 * - message: optional note (e.g., "Covered parking with CCTV, 24/7 access").
 * - status: pending until renter accepts or rejects via acceptOffer flow.
 */

import mongoose from "mongoose";

const spaceOfferSchema = new mongoose.Schema(
  {
    // The requirement this offer is responding to.
    proposal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Proposal",
      required: true,
    },
    // The space the host is proposing.
    space: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Space",
      required: true,
    },
    // The host user making this offer (redundant with Space.host but convenient).
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Optional descriptive message for the renter.
    message: {
      type: String,
      default: "",
      trim: true,
    },
    // Tracks the lifecycle of the offer with respect to a Proposal.
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("SpaceOffer", spaceOfferSchema);

