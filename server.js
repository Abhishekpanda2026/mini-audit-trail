import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { computeWordDelta, splitWordsSafe, makeIstStamp } from "./utils/textTools.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

let allSavedVersionsList = [];
let previousSavedText = "";

// id generator
function randomId() {
  const a = Math.random().toString(36).slice(2, 8);
  const b = Date.now().toString(36);
  return `${a}-${b}`;
}

// POST /saveVersion
app.post("/saveVersion", (req, res) => {
  try {
    const incomingText = req.body?.text || "";

    const delta = computeWordDelta(previousSavedText, incomingText);

    const versionRecord = {
      id: randomId(),
      timestamp: makeIstStamp(),
      addedWords: delta.wordsInserted,
      removedWords: delta.wordsGone,
      oldLength: splitWordsSafe(previousSavedText).length,
      newLength: splitWordsSafe(incomingText).length
    };

    allSavedVersionsList.unshift(versionRecord);
    previousSavedText = incomingText;

    res.status(201).json(versionRecord);
  } catch (err) {
    console.error("Error saving version:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET /versions
app.get("/versions", (req, res) => {
  res.json(allSavedVersionsList);
});

// backend test reset
app.post("/reset", (req, res) => {
  allSavedVersionsList = [];
  previousSavedText = "";
  res.json({ ok: true });
});

// serve frontend
app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
