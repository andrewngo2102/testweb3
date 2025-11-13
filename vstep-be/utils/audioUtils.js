const fs = require("fs");
const path = require("path");

const saveBase64Audio = (base64Data, fileName) => {
  // Loại bỏ phần prefix: "data:audio/xxx;base64,"
  const matches = base64Data.match(/^data:audio\/(\w+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("Invalid base64 audio data");
  }

  const ext = matches[1]; // mp3, wav, etc.
  const audioBuffer = Buffer.from(matches[2], "base64");
  const outputPath = path.join(__dirname, "uploads", `${fileName}.${ext}`);

  fs.writeFileSync(outputPath, audioBuffer);
  return outputPath;
};
