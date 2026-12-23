import express from "express";
import { getFinalStatus, BlockedUrlError } from "./safeRequest.js";
import { validateUrl } from "./validateUrl.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.post("/api/check-url", async (req, res) => {
  const { url, error } = validateUrl(req.body?.url);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const status = await getFinalStatus(url, AbortSignal.timeout(5000));

    res.json({
      working: true,
      valid: status >= 200 && status < 300,
      status,
    });
  } catch (error) {
    if (error instanceof BlockedUrlError) {
      return res.status(400).json({ message: "This URL is not allowed" });
    }
    res.json({ working: false, valid: false, status: null });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }

  const status = err.status ?? 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status >= 500 ? "Something went wrong" : "Invalid request",
  });
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
