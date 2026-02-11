import express from "express";
import cors from "cors";
import { healthRouter } from "./routes/health.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use(healthRouter);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
