import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 3001;
const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/contact", (request, response) => {
  const { name, email, message } = request.body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string"
  ) {
    return response.status(400).json({ error: "Please complete every field." });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanMessage = message.trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  if (
    cleanName.length < 2 ||
    cleanName.length > 100 ||
    !validEmail ||
    cleanMessage.length < 10 ||
    cleanMessage.length > 5000
  ) {
    return response.status(400).json({
      error:
        "Check your name, email, and message. Messages must be between 10 and 5,000 characters.",
    });
  }

  return response.status(202).json({
    message:
      "Your message passed validation, but email delivery is not configured yet. Please contact me by email instead.",
  });
});

const distDirectory = path.join(rootDirectory, "dist");
app.use(express.static(distDirectory));
app.use((request, response, next) => {
  if (request.method !== "GET" || request.path.startsWith("/api/")) {
    return next();
  }

  return response.sendFile(path.join(distDirectory, "index.html"), (error) => {
    if (error) next(error);
  });
});

app.listen(port, () => {
  console.log(`Portfolio API listening on http://127.0.0.1:${port}`);
});
