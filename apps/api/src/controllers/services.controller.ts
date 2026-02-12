import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware";
import { Service } from "../models/Service";

export async function createService(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const { title, description, durationMinutes, priceEUR } = req.body as {
      title?: string;
      description?: string;
      durationMinutes?: number;
      priceEUR?: number;
    };

    if (!title || !durationMinutes || priceEUR === undefined) {
      return res.status(400).json({ message: "title, durationMinutes y priceEUR son obligatorios" });
    }

    const service = await Service.create({
      coachUserId,
      title,
      description: description ?? "",
      durationMinutes,
      priceEUR
    });

    return res.status(201).json({ service });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error creando servicio" });
  }
}

export async function listMyServices(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const services = await Service.find({ coachUserId }).sort({ createdAt: -1 });
    return res.json({ services });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error listando servicios" });
  }
}

export async function deleteService(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const { id } = req.params;

    const deleted = await Service.findOneAndDelete({ _id: id, coachUserId });
    if (!deleted) return res.status(404).json({ message: "Servicio no encontrado" });

    return res.json({ message: "Servicio eliminado" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error eliminando servicio" });
  }
}
