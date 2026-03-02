import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createBooking, listCoachBookings, cancelMyBooking, listCoachBookingsByDate } from "../controllers/bookings.controller";
import { requireRole } from "../middleware/role.middleware";



export const bookingsRouter = Router();

// Cliente (autenticado) crea reserva
bookingsRouter.post("/bookings", requireAuth, createBooking);
bookingsRouter.get("/bookings/me", requireAuth, listCoachBookingsByDate);
bookingsRouter.delete("/bookings/:id", requireAuth, cancelMyBooking);

bookingsRouter.get("/coach/bookings", requireAuth, requireRole("coach"), listCoachBookings);