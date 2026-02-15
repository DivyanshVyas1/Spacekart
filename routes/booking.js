import express from "express";
import { isAuthenticated } from '../middleware/auth.js';
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  cancelBooking
} from "../controllers/booking.js";

const bookingRouter = express.Router();

bookingRouter.post("/create", isAuthenticated, createBooking);
bookingRouter.get("/", isAuthenticated, getBookings);
bookingRouter.get("/:id", isAuthenticated, getBookingById);
bookingRouter.put("/:id", isAuthenticated, updateBooking);
bookingRouter.post("/:id/cancel", isAuthenticated, cancelBooking);

export default bookingRouter;
