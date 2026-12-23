import express from "express";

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
    const response = await fetch(parsed, { signal: AbortSignal.timeout(5000) });
    await response.body?.cancel(); // we only need the status

    res.json({
      working: true,
      valid: response.ok,
      status: response.status,
    });
  } catch {
    res.json({
      working: false,
      valid: false,
      status: null,
    });
  }
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
