import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createBooking, listCoachBookings, cancelMyBooking } from "../controllers/bookings.controller";


export const bookingsRouter = Router();

// Cliente (autenticado) crea reserva
bookingsRouter.post("/bookings", requireAuth, createBooking);
bookingsRouter.delete("/bookings/:id", requireAuth, cancelMyBooking);

bookingsRouter.get("/coach/bookings", listCoachBookings);
