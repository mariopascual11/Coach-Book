import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createBooking, listCoachBookings } from "../controllers/bookings.controller";

export const bookingsRouter = Router();

// Cliente (autenticado) crea reserva
bookingsRouter.post("/bookings", requireAuth, createBooking);


bookingsRouter.get("/coach/bookings", listCoachBookings);
