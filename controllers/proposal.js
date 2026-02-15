/**
 * FILE OVERVIEW
 * -------------
 * Proposal & offer controller functions.
 *
 * PURPOSE:
 * - Manage "requirements" (proposals) posted by renters.
 * - Allow hosts to propose their spaces against those requirements.
 * - Allow renters to review incoming offers and accept one.
 * - Automatically create a booking and clean up state when an offer is accepted.
 *
 * EXPORTED HANDLERS:
 * - createProposal: renter posts a new requirement.
 * - getProposals: list all proposals for hosts to browse.
 * - createSpaceOffer: host proposes one of their spaces for a proposal.
 * - getOffersForMe: renter sees offers made for their proposals.
 * - acceptOffer: renter accepts an offer, which creates a booking and closes the proposal.
 */

import Proposal from "../models/proposal.js";
import Space from "../models/space.js";
import SpaceOffer from "../models/spaceOffer.js";
import Booking from "../models/booking.js";

// Create a new proposal / requirement
export const createProposal = async (req, res) => {
  try {
    const { text, userName, userAvatar, location, date } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required",
      });
    }

    const proposal = await Proposal.create({
      text: text.trim(),
      userName: req.user?.name || userName || "Guest",
      userAvatar: userAvatar || "",
      location: location || "",
      date: date ? new Date(date) : undefined,
      createdBy: req.user?._id,
    });

    res.status(201).json({
      success: true,
      message: "Proposal posted successfully",
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all proposals / requirements
export const getProposals = async (_req, res) => {
  try {
    const proposals = await Proposal.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: proposals.length,
      proposals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Host proposes one of their spaces for a requirement
export const createSpaceOffer = async (req, res) => {
  try {
    const { id: proposalId } = req.params;
    const { spaceId, message } = req.body;

    if (!spaceId) {
      return res.status(400).json({
        success: false,
        message: "spaceId is required",
      });
    }

    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Prevent users from proposing their own requirement
    if (proposal.createdBy && proposal.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot propose a space to your own requirement",
      });
    }

    const space = await Space.findById(spaceId);
    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Space not found",
      });
    }

    // Ensure this space belongs to the current user
    if (space.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only propose your own spaces",
      });
    }

    const offer = await SpaceOffer.create({
      proposal: proposalId,
      space: spaceId,
      host: req.user._id,
      message: message || "",
    });

    // Populate all fields - use execPopulate() or findById with populate
    const populatedOffer = await SpaceOffer.findById(offer._id)
      .populate("proposal", "text userName")
      .populate("space", "title")
      .populate("host", "name");

    res.status(201).json({
      success: true,
      message: "Space proposed successfully",
      offer: populatedOffer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Requirements owner sees all offers made to their proposals
export const getOffersForMe = async (req, res) => {
  try {
    const myProposals = await Proposal.find({ createdBy: req.user._id }).select("_id");
    const ids = myProposals.map((p) => p._id);

    const offers = await SpaceOffer.find({ proposal: { $in: ids } })
      .populate("proposal", "text userName")
      .populate("space", "title type photos")
      .populate("host", "name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: offers.length,
      offers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Requirements owner accepts an offer
export const acceptOffer = async (req, res) => {
  try {
    const { offerId } = req.params;

    const offer = await SpaceOffer.findById(offerId)
      .populate("proposal")
      .populate("space");
    
    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    if (!offer.proposal.createdBy || offer.proposal.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only act on offers for your own proposals",
      });
    }

    // Check if space is published
    if (offer.space.status !== "published") {
      return res.status(400).json({
        success: false,
        message: "Space is not available for booking",
      });
    }

    // Reject all other offers for the same proposal first
    await SpaceOffer.updateMany(
      { _id: { $ne: offer._id }, proposal: offer.proposal._id, status: "pending" },
      { $set: { status: "rejected" } }
    );

    // Mark this offer as accepted
    offer.status = "accepted";
    await offer.save();

    // Create a booking automatically
    // Use proposal date as startDate, or today if not available
    const startDate = offer.proposal.date ? new Date(offer.proposal.date) : new Date();
    const interval = "daily"; // Default to daily, can be made configurable later
    let endDate;
    let totalAmount = 0;

    // Calculate end date and amount based on interval
    switch (interval) {
      case "hourly":
        endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour
        totalAmount = offer.space.pricing?.hourly || 0;
        break;
      case "daily":
      case "daywise":
        endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000); // 1 day
        totalAmount = offer.space.pricing?.daily || 0;
        break;
      case "monthly":
        endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);
        totalAmount = offer.space.pricing?.monthly || 0;
        break;
      default:
        endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000); // Default to 1 day
        totalAmount = offer.space.pricing?.daily || 0;
    }

    // Create booking
    const booking = await Booking.create({
      renter: req.user._id, // The proposal creator becomes the renter
      space: offer.space._id,
      startDate: startDate,
      endDate: endDate,
      interval: interval,
      totalAmount: totalAmount,
      status: offer.space.availability?.instantBook ? "confirmed" : "pending"
    });

    // Populate booking details
    await booking.populate("space", "title type address photos");
    await booking.populate("renter", "name email");

    // Delete the proposal since it's been accepted
    await Proposal.findByIdAndDelete(offer.proposal._id);

    res.json({
      success: true,
      message: "Offer accepted, booking created, and proposal deleted",
      offer,
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

