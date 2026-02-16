import type { Request, Response } from "express";
import { CoachProfile } from "../models/CoachProfile";
import { Service } from "../models/Service";
import { Types } from "mongoose";


export async function listCoaches(_req: Request, res: Response) {
  try {
    const coaches = await CoachProfile.aggregate([
      {
        $lookup: {
          from: "services",
          localField: "userId",
          foreignField: "coachUserId",
          as: "services"
        }
      },
      {
        $addFields: {
          servicesCount: { $size: "$services" }
        }
      },
      {
        $match: {
          servicesCount: { $gt: 0 }
        }
      },
      {
        $project: {
          userId: 1,
          displayName: 1,
          bio: 1,
          location: 1,
          languages: 1,
          servicesCount: 1
        }
      },
      { $sort: { servicesCount: -1 } },
      { $limit: 50 }
    ]);

    return res.json({ coaches });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error listando coaches" });
  }
}

export async function getCoachById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || id === "undefined") return res.status(400).json({ message: "id inválido" });

    const coach = await CoachProfile.findOne({ userId: id }).select("userId displayName bio location languages");
    if (!coach) return res.status(404).json({ message: "Coach no encontrado" });

    const services = await Service.find({ coachUserId: id }).select("title description durationMinutes priceEUR");

    return res.json({ coach, services });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error obteniendo coach" });
  }
}
