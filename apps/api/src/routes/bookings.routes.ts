import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import {
  createBooking,
  listCoachBookings,
  cancelMyBooking,
  listMyBookings
} from "../controllers/bookings.controller";

export const bookingsRouter = Router();


bookingsRouter.post("/bookings", requireAuth, requireRole("client"), createBooking);
bookingsRouter.get("/bookings/me", requireAuth, requireRole("client"), listMyBookings);
bookingsRouter.delete("/bookings/:id", requireAuth, requireRole("client"), cancelMyBooking);
bookingsRouter.get("/coach/bookings", requireAuth, requireRole("coach"), listCoachBookings);