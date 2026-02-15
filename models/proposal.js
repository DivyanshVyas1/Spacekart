/**
 * FILE OVERVIEW
 * -------------
 * Defines the Proposal schema and model.
 *
 * WHAT A "PROPOSAL" REPRESENTS:
 * - A renter's requirement or "want" description (e.g. "Need warehouse in city center for 3 months").
 * - Acts as a "demand" side record to which hosts can attach SpaceOffers.
 *
 * KEY FIELDS:
 * - text: free-form requirement description entered by the user.
 * - userName / userAvatar: snapshot of who posted the requirement (for UI display).
 * - location / date: optional metadata to help hosts understand context.
 * - createdBy: reference to the User that owns this requirement.
 */

import mongoose from "mongoose";

const proposalSchema = new mongoose.Schema(
  {
    // Main text the renter typed describing their requirement.
    text: {
      type: String,
      required: true,
      trim: true,
    },
    // Name shown alongside the requirement; defaults to "Guest" if not provided.
    userName: {
      type: String,
      default: "Guest",
      trim: true,
    },
    // Optional avatar URL; most often empty for now.
    userAvatar: {
      type: String,
      default: "",
    },
    // Free-form location text (e.g., city or area).
    location: {
      type: String,
      default: "",
    },
    // Optional date indicating when the requirement is for (used when deriving booking start).
    date: {
      type: Date,
    },
    // Owning user (used to determine who is allowed to see/accept offers).
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Proposal", proposalSchema);

