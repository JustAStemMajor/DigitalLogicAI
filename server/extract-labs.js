
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { PDFParse } from "pdf-parse";

const PDF_PATH = new URL(
  "./labs/DigitalLogicLabManual.pdf",
  import.meta.url
);

const OUTPUT_FOLDER = new URL("./extracted/", import.meta.url);

const OUTPUT_PATH = new URL(
  "./extracted/lab-manual.txt",
  import.meta.url
);

async function extractLabManual() {
  let parser;

  try {
    console.log("Reading Digital Logic Lab Manual...");

    const pdfBuffer = await readFile(PDF_PATH);

    parser = new PDFParse({
      data: pdfBuffer,
    });

    const result = await parser.getText();

    await mkdir(OUTPUT_FOLDER, {
      recursive: true,
    });

    await writeFile(
      OUTPUT_PATH,
      result.text,
      "utf8"
    );

    console.log("PDF extraction completed successfully.");
    console.log(`Extracted ${result.text.length} characters.`);
    console.log("Created: extracted/lab-manual.txt");
  } catch (error) {
    console.error("Could not extract the PDF.");
    console.error(error);

    process.exitCode = 1;
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}

extractLabManual();
