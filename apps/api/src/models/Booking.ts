import { Schema, model } from "mongoose";

const bookingSchema = new Schema(
  {
    coachUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    clientUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", required: true },

    date: { type: String, required: true },       // "YYYY-MM-DD"
    start: { type: String, required: true },      // "HH:mm"
    end: { type: String, required: true },        // "HH:mm"

    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" }
  },
  { timestamps: true }
);

// Evita doble reserva exacta del mismo slot para el mismo coach
bookingSchema.index({ coachUserId: 1, date: 1, start: 1, status: 1 });

export const Booking = model("Booking", bookingSchema);
