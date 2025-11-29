// simple helper to split words
export function splitWordsSafe(txt) {
  if (!txt || typeof txt !== "string") return [];
  const normalized = txt.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  const raw = normalized.split(" ");

  const cleaned = [];
  for (let w of raw) {
    let c = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "");
    c = c.toLowerCase();
    if (c) cleaned.push(c);
  }
  return cleaned;
}

// count map
function countMap(arr) {
  const m = {};
  for (let w of arr) m[w] = (m[w] || 0) + 1;
  return m;
}

// compute diff
export function computeWordDelta(oldText, newText) {
  const oldWords = splitWordsSafe(oldText);
  const newWords = splitWordsSafe(newText);

  const oldCounts = countMap(oldWords);
  const newCounts = countMap(newWords);

  let wordsInserted = [];
  let wordsGone = [];

  for (let w in newCounts) {
    if (!oldCounts[w]) wordsInserted.push(w);
  }
  for (let w in oldCounts) {
    if (!newCounts[w]) wordsGone.push(w);
  }

  return { wordsInserted, wordsGone };
}

// formatted IST timestamp
export function makeIstStamp() {
  const s = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: false
  });

  const parts = s.split(",");
  const datePart = parts[0].trim();
  const timePart = parts[1].trim();

  const [dd, mm, yyyy] = datePart.split("/");
  const [HH, MM] = timePart.split(":");

  if (!yyyy || !mm || !dd || !HH || !MM) {
    return new Date().toISOString().slice(0, 16).replace("T", " ");
  }

  return `${yyyy}-${mm}-${dd} ${HH}:${MM}`;
}
