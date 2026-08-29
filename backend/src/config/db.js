import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(__dirname, "..", "..", "data.json");

// Loads the whole "database" (a plain JSON file) into memory.
function readData() {
  if (!fs.existsSync(dbFile)) {
    return { users: [], nextId: 1 };
  }
  return JSON.parse(fs.readFileSync(dbFile, "utf-8"));
}

function writeData(data) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
}

// Creates the file on first boot so it always exists.
if (!fs.existsSync(dbFile)) {
  writeData({ users: [], nextId: 1 });
}

export const db = { readData, writeData };
