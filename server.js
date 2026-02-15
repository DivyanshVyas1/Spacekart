/**
 * FILE OVERVIEW
 * -------------
 * This is the main entrypoint for the backend API.
 *
 * Responsibilities:
 * - Load environment variables (Mongo URI, secrets, etc.).
 * - Connect to the MongoDB database.
 * - Create and configure the Express application.
 * - Register global middleware (JSON parsing, cookies, CORS).
 * - Mount all feature routers under the `/api` prefix.
 * - Start the HTTP server and listen on a port.
 *
 * If you want to understand "how the backend boots up", start from this file.
 */

import express from 'express';
import mongoose from 'mongoose';
import userRouter from './routes/user.js';
import { config } from "dotenv";
import cookieParser from "cookie-parser";
import spaceRouter from './routes/space.js';
import bookingRouter from './routes/booking.js';
import proposalRouter from './routes/proposal.js';
import cors from 'cors';

// Create a single Express application instance for the whole API.
const app = express();

// Parse incoming JSON request bodies so controllers can read `req.body`.
app.use(express.json());
// Parse cookies into `req.cookies` (used by auth middleware to read the token).
app.use(cookieParser());

// Allow the React frontend (running on another origin) to talk to this API
// and send cookies for authenticated requests.
app.use(cors({
    origin: true, // reflect the requesting origin (in dev) or configure explicitly in prod
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true, // Allow cookies to be sent
}));

// Load environment variables from ./data/config.env
config({
    path:"./data/config.env"
});

// Establish a connection to MongoDB before handling requests.
mongoose.connect(process.env.MONGO_URI,{
    dbName: "spacekart"
}).then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.error("Error connecting to MongoDB:", err);
}); 


// Mount domain routers. Each router file further breaks down routes by feature.
app.use('/api/users', userRouter);        // registration, login, profile
app.use('/api/spaces', spaceRouter);      // space CRUD and queries
app.use('/api/bookings', bookingRouter);  // booking creation and listing
app.use('/api/proposals', proposalRouter);// requirements and space offers


const PORT = 3000;

// Start the HTTP server. From here the app is ready to receive requests.
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});