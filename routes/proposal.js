import express from "express";
import { isAuthenticated } from "../middleware/auth.js";
import {
  createProposal,
  getProposals,
  createSpaceOffer,
  getOffersForMe,
  acceptOffer,
} from "../controllers/proposal.js";

const proposalRouter = express.Router();

// Requirements
proposalRouter.post("/", isAuthenticated, createProposal);
proposalRouter.get("/", getProposals);

// Hosts propose their spaces for a requirement
proposalRouter.post("/:id/offers", isAuthenticated, createSpaceOffer);

// Requirement owner views and accepts offers
proposalRouter.get("/offers/for-me", isAuthenticated, getOffersForMe);
proposalRouter.post("/offers/:offerId/accept", isAuthenticated, acceptOffer);

export default proposalRouter;

