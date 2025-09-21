import express from "express";
import cors from "cors";

const app = express();

// middlewares
app.use(cors());
app.use(express.json());

// sample route
app.get("/", (req, res) => {
  res.send("Backend API is running 🚀");
});

export default app;