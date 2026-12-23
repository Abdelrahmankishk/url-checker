import express from "express";
import {
  getFinalStatus,
  BlockedUrlError,
  TooManyRedirectsError,
} from "./safeRequest.js";
import { validateUrl } from "./validateUrl.js";
import { describeStatus, describeError } from "./describe.js";
import { checkUrlLimiter } from "./rateLimiter.js";
import helmet from "helmet";
import { getCached, setCached } from "./cache.js";

const app = express();
const PORT = 3000;

app.use(helmet());
app.use(express.json({ limit: "4kb" }));

app.post("/api/check-url", checkUrlLimiter, async (req, res) => {
  const { url, error } = validateUrl(req.body?.url);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const cached = getCached(url.href);
  if (cached) {
    return res.json(cached);
  }

  const signal = AbortSignal.timeout(5000);
  let result;

  try {
    const status = await getFinalStatus(url, signal);

    result = {
      working: true,
      valid: status >= 200 && status < 300,
      status,
      message: describeStatus(status),
    };
  } catch (error) {
    if (error instanceof BlockedUrlError) {
      return res.status(400).json({ message: "This URL is not allowed" });
    }

    let message = describeError(error);
    if (signal.aborted) message = "The server took too long to respond";
    if (error instanceof TooManyRedirectsError) message = "Too many redirects";

    result = { working: false, valid: false, status: null, message };
  }

  setCached(url.href, result);
  res.json(result);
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
