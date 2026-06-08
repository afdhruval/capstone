// Import the Express web framework for building our dynamic router

import express from "express";
import morgan from "morgan";

// Import http-proxy-middleware to forward incoming requests to the respective sandbox services
// import { createProxyMiddleware } from "http-proxy-middelware"
import { createProxyMiddleware } from "http-proxy-middleware";

// Initialize the Express router application
const app = express();
app.use(morgan("combined"));
app.get("/api/status/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const proxies = {};

function getProxy(sandboxId) {
  const target = `http://sandbox-service-${sandboxId}`;

  if (!proxies[sandboxId]) {
    proxies[sandboxId] = createProxyMiddleware({
      target,
      changeOrigin: true,
      ws: true,
    });
  }
  return proxies[sandboxId];
}

app.get("/api/status/ready", (req, res) => {
  res.status(200).json({ status: "ready" });
});

app.use((req, res, next) => {
  const host = req.headers.host;
  const sandboxId = host.split(".")[0];
  getProxy(sandboxId)(req, res, next);

  return getProxy(sandboxId)(req, res, next);
});

// Export the configured router application to be used by server.js
export default app;
