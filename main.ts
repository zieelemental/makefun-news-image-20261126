// main.ts — copies entry.png to the output directory and verifies the copy.
// Node 22, stdlib only. No network, no randomness, no clock: deterministic.
// Usage: MAKEFUN_OUTPUT_DIR=/some/dir node main.ts   (defaults to /output)

const fs = require('node:fs');
const path = require('node:path');

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main() {
  const source = path.join(__dirname, 'entry.png');
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const destination = path.join(outputDir, 'entry.png');

  let sourceBytes;
  try {
    sourceBytes = fs.readFileSync(source);
  } catch (err) {
    fail(`cannot read source entry.png: ${err.message}`);
  }

  if (sourceBytes.length < PNG_MAGIC.length) {
    fail('source entry.png is too small to be a PNG');
  }
  if (!sourceBytes.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    fail('source entry.png does not start with the PNG magic bytes');
  }

  try {
    fs.mkdirSync(outputDir, { recursive: true });
  } catch (err) {
    fail(`cannot create output directory ${outputDir}: ${err.message}`);
  }

  try {
    fs.writeFileSync(destination, sourceBytes);
  } catch (err) {
    fail(`cannot write ${destination}: ${err.message}`);
  }

  let copiedBytes;
  try {
    copiedBytes = fs.readFileSync(destination);
  } catch (err) {
    fail(`cannot read back ${destination}: ${err.message}`);
  }

  if (copiedBytes.length !== sourceBytes.length) {
    fail(
      `size mismatch: copied ${copiedBytes.length} bytes, ` +
        `source has ${sourceBytes.length} bytes`,
    );
  }
  if (!copiedBytes.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    fail('copied file does not start with the PNG magic bytes');
  }
  if (!copiedBytes.equals(sourceBytes)) {
    fail('copied bytes differ from source bytes');
  }

  console.log(
    `ok: entry.png copied to ${destination} ` +
      `(${sourceBytes.length} bytes, PNG signature verified)`,
  );
}

main();
