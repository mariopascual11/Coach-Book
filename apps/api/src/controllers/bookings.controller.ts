import type { Response, Request } from "express";
import { Service } from "../models/Service";
import { AvailabilityRule } from "../models/AvailabilityRule";
import { Booking } from "../models/Booking";
import { parseISO, getDay } from "date-fns";
import type { AuthRequest } from "../middleware/auth.middleware";
import { Types } from "mongoose";

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function isSlotWithinRanges(start: string, end: string, ranges: { start: string; end: string }[]) {
  const s = toMinutes(start);
  const e = toMinutes(end);
  return ranges.some((r) => toMinutes(r.start) <= s && e <= toMinutes(r.end));
}

// Cliente reserva
export async function createBooking(req: AuthRequest, res: Response) {
  try {
    const clientUserId = req.user?.sub;
    if (!clientUserId) return res.status(401).json({ message: "No autenticado" });

    const { coachUserId, serviceId, date, start } = req.body as {
      coachUserId?: string;
      serviceId?: string;
      date?: string;   // YYYY-MM-DD
      start?: string;  // HH:mm
    };

    if (!coachUserId || !serviceId || !date || !start) {
      return res.status(400).json({ message: "coachUserId, serviceId, date y start son obligatorios" });
    }

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: "Servicio no encontrado" });

    // Calcular end según duración
    const startMin = toMinutes(start);
    const endMin = startMin + service.durationMinutes;
    const end = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;

    // Comprobar disponibilidad
    const rule = await AvailabilityRule.findOne({ coachUserId });
    if (!rule) return res.status(404).json({ message: "Coach sin disponibilidad" });

    const day = getDay(parseISO(date)); // 0..6
    const ranges = (rule.weekly as any)?.get?.(String(day)) ?? (rule.weekly as any)?.[String(day)] ?? [];

    if (!isSlotWithinRanges(start, end, ranges)) {
      return res.status(400).json({ message: "Slot fuera de disponibilidad" });
    }

    const existing = await Booking.findOne({ coachUserId, date, start, status: "confirmed" });
    if (existing) return res.status(409).json({ message: "Ese slot ya está reservado" });

    const booking = await Booking.create({
      coachUserId,
      clientUserId,
      serviceId,
      date,
      start,
      end,
      status: "confirmed"
    });

    return res.status(201).json({ booking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error creando booking" });
  }
}

// Coach agenda por fecha
export async function listCoachBookings(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const { date } = req.query as { date?: string };
    if (!date) return res.status(400).json({ message: "date es obligatorio" });

    const bookings = await Booking.aggregate([
      {
        $match: {
          coachUserId: new Types.ObjectId(coachUserId),
          date,
          status: "confirmed"
        }
      },
      { $sort: { start: 1 } },

      {
        $lookup: {
          from: "users",
          localField: "clientUserId",
          foreignField: "_id",
          as: "client"
        }
      },
      { $unwind: { path: "$client", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "services",
          localField: "serviceId",
          foreignField: "_id",
          as: "service"
        }
      },
      { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },

      {
        $project: {
          date: 1,
          start: 1,
          end: 1,
          status: 1,
          clientUserId: 1,
          serviceId: 1,
          clientEmail: "$client.email",
          serviceTitle: "$service.title"
        }
      }
    ]);

    return res.json({ bookings });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error listando agenda del coach" });
  }
}


// Cliente cancela reserva
export async function cancelMyBooking(req: AuthRequest, res: Response) {
  try {
    const clientUserId = req.user?.sub;
    if (!clientUserId) return res.status(401).json({ message: "No autenticado" });

    const { id } = req.params;

    const booking = await Booking.findOneAndUpdate(
      { _id: id, clientUserId, status: "confirmed" },
      { status: "cancelled" },
      { new: true }
    );

    if (!booking) return res.status(404).json({ message: "Reserva no encontrada" });

    return res.json({ booking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error cancelando reserva" });
  }
}

export async function listMyBookings(req: AuthRequest, res: Response) {
  try {
    const clientUserId = req.user?.sub;
    if (!clientUserId) return res.status(401).json({ message: "No autenticado" });

    const bookings = await Booking.aggregate([
      {
        $match: {
          clientUserId: new Types.ObjectId(clientUserId)
        }
      },
      { $sort: { createdAt: -1 } },

      {
        $lookup: {
          from: "coachprofiles",
          localField: "coachUserId",
          foreignField: "userId",
          as: "coachProfile"
        }
      },
      { $unwind: { path: "$coachProfile", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "services",
          localField: "serviceId",
          foreignField: "_id",
          as: "service"
        }
      },
      { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },

      {
        $project: {
          date: 1,
          start: 1,
          end: 1,
          status: 1,
          coachUserId: 1,
          serviceId: 1,
          createdAt: 1,
          coachDisplayName: "$coachProfile.displayName",
          serviceTitle: "$service.title"
        }
      }
    ]);

    return res.json({ bookings });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error listando reservas del cliente" });
  }
}

export const listCoachBookingsByDate = listCoachBookings;
