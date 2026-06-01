import express from "express";
import morgan from "morgan";

const app = express();
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
import { createpod } from "./kubernetes/pod.js"
import { createService } from "./kubernetes/service.js"
import { v7 as uuid } from "uuid"

app.get("/api/sandbox/health", (req, res) => {
  res.status(200).json({
    message: "this api is working fine ",

  });
});

app.post("/api/sandbox/start", async (req, res) => {

  const sandboxId = uuid()

  await Promise.all([
    createpod(sandboxId),
    createService(sandboxId)
  ])


  return res.status(201).json({
    message: "Sandbox environment created successfully",
    sandboxId,
    previeUrl: `https://${sandboxId}.preview.localhost`
  })
})

export default app;
