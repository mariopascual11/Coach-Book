import express from "express";
import cors from "cors";
import "dotenv/config";
import { healthRouter } from "./routes/health.routes";
import { connectDB } from "./db";
import { authRouter } from "./routes/auth.routes";
import { usersRouter } from "./routes/users.routes";
import { coachRouter } from "./routes/coach.routes";
import { servicesRouter } from "./routes/services.routes";
import { availabilityRouter } from "./routes/availability.routes";
import { bookingsRouter } from "./routes/bookings.routes";
import { publicRouter } from "./routes/public.routes";
import { coachProfileRouter } from "./routes/coachProfile.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use(healthRouter);
app.use(authRouter);
app.use(usersRouter);
app.use(coachRouter);
app.use(servicesRouter);
app.use(availabilityRouter);
app.use(bookingsRouter);
app.use(publicRouter);
app.use(coachProfileRouter);
app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: true
  })
);



const PORT = process.env.PORT || 4000;

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error("MONGODB_URI no está definido en .env");

  await connectDB(mongoUri);

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Error al arrancar la API:", err);
  process.exit(1);
});
