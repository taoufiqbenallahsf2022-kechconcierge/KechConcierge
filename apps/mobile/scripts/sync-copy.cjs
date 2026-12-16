const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
for (const locale of ["en", "fr", "es", "pt", "it", "de"]) {
  fs.copyFileSync(
    path.resolve(root, "../website/src/messages", locale + ".json"),
    path.join(root, "src/messages", locale + ".json"),
  );
}
console.log("Updated six mobile translation dictionaries from the website.");
