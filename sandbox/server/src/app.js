// Import the Express web framework
import express from "express";
// Import Morgan middleware for HTTP request logging
import morgan from "morgan";

// Initialize the Express application instance
const app = express();
// Enable request logging in "dev" format (concise output colored by response status)
app.use(morgan("dev"));
// Use middleware to automatically parse incoming JSON payloads in request bodies
app.use(express.json());
// Use middleware to parse URL-encoded bodies (e.g., from form submissions)
app.use(express.urlencoded({ extended: true }));

// Import custom functions to interact with the Kubernetes API
import { createpod } from "./kubernetes/pod.js";
import { createService } from "./kubernetes/service.js";
// Import the UUID library to generate unique identifiers (version 7)
import { v7 as uuid } from "uuid";

// Define a simple health check endpoint for Kubernetes liveness/readiness probes
app.get("/api/sandbox/health", (req, res) => {
  // Return a 200 OK status to indicate the server is running and healthy
  res.status(200).json({
    message: "this api is working fine ",
  });
});

// Define the endpoint to provision a new sandbox environment
app.post("/api/sandbox/start", async (req, res) => {
  // Generate a new unique ID for this sandbox instance
  const sandboxId = uuid();

  // Execute both K8s API calls concurrently: create the Pod and the Service
  await Promise.all([createpod(sandboxId), createService(sandboxId)]);

  // Respond to the client with a 201 Created status and the sandbox details
  return res.status(201).json({
    message: "Sandbox environment created successfully",
    sandboxId,
    // nip.io provides free wildcard DNS: {sandboxId}.127.0.0.1.nip.io resolves to 127.0.0.1
    // Port 32288 is the nginx ingress controller NodePort for HTTP
    previewUrl: `http://${sandboxId}.127.0.0.1.nip.io:8080`,
  });
});

// Export the fully configured Express app instance
export default app;
