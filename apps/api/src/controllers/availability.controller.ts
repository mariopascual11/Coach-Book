import type { Response, Request } from "express";
import type { AuthRequest } from "../middleware/auth.middleware";
import { AvailabilityRule } from "../models/AvailabilityRule";
import { Service } from "../models/Service";
import { parseISO, getDay, addMinutes, format } from "date-fns";
import { Booking } from "../models/Booking";


function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function toHHMM(total: number) {
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export async function upsertAvailability(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const { weekly, timezone } = req.body as {
      weekly?: Record<string, { start: string; end: string }[]>;
      timezone?: string;
    };

    if (!weekly || typeof weekly !== "object") {
      return res.status(400).json({ message: "weekly es obligatorio y debe ser un objeto" });
    }

    const doc = await AvailabilityRule.findOneAndUpdate(
      { coachUserId },
      { weekly, timezone: timezone ?? "Europe/Madrid" },
      { new: true, upsert: true }
    );

    return res.status(201).json({ availability: doc });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error guardando disponibilidad" });
  }
}

export async function getMyAvailability(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const doc = await AvailabilityRule.findOne({ coachUserId });
    if (!doc) return res.status(404).json({ message: "No hay disponibilidad guardada" });

    return res.json({ availability: doc });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error obteniendo disponibilidad" });
  }
}

export async function getSlots(req: Request, res: Response) {
  try {
    const { coachUserId, date, serviceId } = req.query as {
      coachUserId?: string;
      date?: string; // YYYY-MM-DD
      serviceId?: string;
    };

    if (!coachUserId || !date || !serviceId) {
      return res.status(400).json({ message: "coachUserId, date y serviceId son obligatorios" });
    }

    const rule = await AvailabilityRule.findOne({ coachUserId });
    if (!rule) return res.status(404).json({ message: "Coach sin disponibilidad" });

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: "Service no encontrado" });

    const day = getDay(parseISO(date)); // 0..6
    const ranges = (rule.weekly as any)?.get?.(String(day)) ?? (rule.weekly as any)?.[String(day)] ?? [];

    const duration = service.durationMinutes;
    const slots: { start: string; end: string }[] = [];

    for (const r of ranges) {
      const startMin = toMinutes(r.start);
      const endMin = toMinutes(r.end);

      for (let t = startMin; t + duration <= endMin; t = t + duration) {
        const start = toHHMM(t);
        const end = toHHMM(t + duration);
        slots.push({ start, end });
      }
    }

    const reserved = await Booking.find({ coachUserId, date, status: "confirmed" }).select("start end -_id");
    const reservedStarts = new Set(reserved.map((b) => b.start));

    const availableSlots = slots.filter((s) => !reservedStarts.has(s.start));

    return res.json({ date, serviceId, coachUserId, slots: availableSlots });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error generando slots" });
  }
}
