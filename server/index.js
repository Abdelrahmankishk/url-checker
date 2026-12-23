import express from "express";
import { getFinalStatus, BlockedUrlError } from "./safeRequest.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.post("/api/check-url", async (req, res) => {
  const { url } = req.body ?? {};

  const parsed = URL.canParse(url) ? new URL(url) : null;
  if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
    return res
      .status(400)
      .json({ message: "Please enter a valid http or https URL" });
  }

  try {
    const status = await getFinalStatus(parsed, AbortSignal.timeout(5000));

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

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
