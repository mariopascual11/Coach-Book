import { Schema, model } from "mongoose";

const serviceSchema = new Schema(
  {
    coachUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    durationMinutes: { type: Number, required: true, min: 15, max: 240 },
    priceEUR: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

export const Service = model("Service", serviceSchema);
