import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { getMyAvailability, getSlots, upsertAvailability } from "../controllers/availability.controller";

export const availabilityRouter = Router();


availabilityRouter.put("/coach/availability", requireAuth, requireRole("coach"), upsertAvailability);
availabilityRouter.get("/coach/availability", requireAuth, requireRole("coach"), getMyAvailability);

//Obtener slots para una fecha y servicio
availabilityRouter.get("/coach/slots", getSlots);
