import express from "express";
import helmet from "helmet";
import { BlockedUrlError } from "./safeRequest.js";
import { validateUrl } from "./validateUrl.js";
import { checkUrlLimiter } from "./rateLimiter.js";
import { checkUrl } from "./checker.js";
import { ServerBusyError } from "./limiter.js";

const app = express();
const PORT = 3000;

app.use(helmet());
app.use(express.json({ limit: "4kb" }));

app.post("/api/check-url", checkUrlLimiter, async (req, res) => {
  const { url, error } = validateUrl(req.body?.url);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    res.json(await checkUrl(url));
  } catch (error) {
    if (error instanceof BlockedUrlError) {
      return res.status(400).json({ message: "This URL is not allowed" });
    }
    if (error instanceof ServerBusyError) {
      return res
        .status(503)
        .json({ message: "Server is busy. Please try again shortly" });
    }
    throw error; // handled by the error handler below
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large" });
  }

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
