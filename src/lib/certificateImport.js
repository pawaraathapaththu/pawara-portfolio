
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

let pdfLibraryPromise;

async function loadPdfLibrary() {
  if (!pdfLibraryPromise) {
    pdfLibraryPromise = import("pdfjs-dist")
      .then((library) => {
        library.GlobalWorkerOptions.workerSrc = workerUrl;
        return library;
      })
      .catch((error) => {
        pdfLibraryPromise = null;
        throw error;
      });
  }

  return pdfLibraryPromise;
}

function cleanText(value = "") {
  return value.replace(/\s+/g, " ").trim();
}

function detectIssuer(text) {
  const issuers = [
    ["HackerRank", /hacker\s*rank/i],
    ["University of Moratuwa", /university of moratuwa/i],
    ["Coursera", /\bcoursera\b/i],
    ["Udemy", /\budemy\b/i],
    ["freeCodeCamp", /freecodecamp/i],
    ["Microsoft", /\bmicrosoft\b/i],
    ["Cisco", /\bcisco\b/i],
    ["Google", /\bgoogle\b/i],
    ["IBM", /\bibm\b/i],
    ["SoloLearn", /\bsololearn\b/i],
  ];

  for (const [name, pattern] of issuers) {
    if (pattern.test(text)) return name;
  }

  return "";
}

function detectTitle(text, fileName) {
  const knownTitles = [
    ["Software Engineer Intern", /software engineer intern/i],
    ["SQL (Advanced)", /sql\s*\(?advanced\)?/i],
    ["SQL (Intermediate)", /sql\s*\(?intermediate\)?/i],
    ["SQL (Basic)", /sql\s*\(?basic\)?/i],
    ["REST API (Intermediate)", /rest\s*api\s*\(?intermediate\)?/i],
    ["Front-End Web Development", /front[-\s]?end web development/i],
    ["Web Design for Beginners", /web design for beginners/i],
    ["Python for Beginners", /python for beginners/i],
    ["Python Programming", /python programming/i],
    ["JavaScript (Basic)", /javascript\s*\(?basic\)?/i],
    ["JavaScript (Intermediate)", /javascript\s*\(?intermediate\)?/i],
    ["React (Basic)", /react\s*\(?basic\)?/i],
    ["Problem Solving (Basic)", /problem solving\s*\(?basic\)?/i],
    ["Problem Solving (Intermediate)", /problem solving\s*\(?intermediate\)?/i],
    ["Java (Basic)", /\bjava\s*\(?basic\)?/i],
    ["Python (Basic)", /python\s*\(?basic\)?/i],
    ["CSS (Basic)", /css\s*\(?basic\)?/i],
    ["Node.js (Basic)", /node\.?js\s*\(?basic\)?/i],
  ];

  const normalizedName = fileName
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ");

  for (const [title, pattern] of knownTitles) {
    if (pattern.test(text)) return title;
  }

  for (const [title, pattern] of knownTitles) {
    if (pattern.test(normalizedName)) return title;
  }

  return normalizedName
    .replace(/\bcertificate\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function detectCategory(title) {
  if (/sql|database|mysql|mongodb/i.test(title)) {
    return "Database";
  }

  if (/rest api|backend|node\.js|php/i.test(title)) {
    return "Backend Development";
  }

  if (
    /web|frontend|front-end|react|html|css/i.test(title)
  ) {
    return "Web Development";
  }

  if (
    /python|javascript|java|programming|problem solving/i.test(title)
  ) {
    return "Programming";
  }

  if (/software engineer/i.test(title)) {
    return "Software Engineering";
  }

  if (/security|cyber/i.test(title)) {
    return "Cybersecurity";
  }

  return "";
}

function formatDate(year, month, day) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);

  if (y < 1990 || y > 2100) return "";

  const date = new Date(Date.UTC(y, m - 1, d));

  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() + 1 !== m ||
    date.getUTCDate() !== d
  ) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

function detectDate(text) {
  const months = [
    "jan", "feb", "mar", "apr",
    "may", "jun", "jul", "aug",
    "sep", "oct", "nov", "dec",
  ];

  const monthPattern =
    "January|February|March|April|May|June|July|" +
    "August|September|October|November|December|" +
    "Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec";

  const monthFirst = text.match(
    new RegExp(
      `\\b(${monthPattern})\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(\\d{4})\\b`,
      "i"
    )
  );

  if (monthFirst) {
    return formatDate(
      monthFirst[3],
      months.indexOf(
        monthFirst[1].slice(0, 3).toLowerCase()
      ) + 1,
      monthFirst[2]
    );
  }

  const dayFirst = text.match(
    new RegExp(
      `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthPattern})[,]?\\s+(\\d{4})\\b`,
      "i"
    )
  );

  if (dayFirst) {
    return formatDate(
      dayFirst[3],
      months.indexOf(
        dayFirst[2].slice(0, 3).toLowerCase()
      ) + 1,
      dayFirst[1]
    );
  }

  const isoDate = text.match(
    /\b(\d{4})-(\d{2})-(\d{2})\b/
  );

  if (isoDate) {
    return formatDate(
      isoDate[1],
      isoDate[2],
      isoDate[3]
    );
  }

  return "";
}

function detectCredentialId(text, issuer) {
  if (issuer === "HackerRank") {
    const hackerRankMatch = text.match(
      /\b(?:certificate\s*id|credential\s*id|id)\s*[:#]\s*([a-f0-9]{12})\b/i
    );

    if (hackerRankMatch) {
      return hackerRankMatch[1].toLowerCase();
    }
  }

  const patterns = [
    /(?:certificate\s*(?:id|number|no\.?)|credential\s*id|verification\s*code)\s*[:#]?\s*([a-z0-9][a-z0-9-]{4,63})/i,
    /\bID\s*[:#]\s*([a-z0-9][a-z0-9-]{5,63})\b/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match?.[1] && /\d/.test(match[1])) {
      return match[1];
    }
  }

  return "";
}

function detectVerificationUrl(
  text,
  annotations,
  issuer,
  credentialId
) {
  const urls = [
    ...annotations
      .map((item) => item.url)
      .filter(Boolean),
    ...(text.match(/https?:\/\/[^\s<>]+/gi) || []),
  ];

  for (const value of urls) {
    try {
      const url = new URL(
        value.replace(/[.,;)]+$/, "")
      );

      if (url.protocol !== "https:") continue;

      if (
        /verify|verification|certificates?|credentials?/i.test(
          url.pathname
        )
      ) {
        return url.href;
      }
    } catch {
      continue;
    }
  }

  // Suggested URL. The administrator must verify it.
  if (
    issuer === "HackerRank" &&
    /^[a-f0-9]{12}$/i.test(credentialId)
  ) {
    return (
      "https://www.hackerrank.com/certificates/" +
      credentialId.toLowerCase()
    );
  }

  return "";
}

function generateDescription(title, issuer, text) {
  if (!title || !issuer || !text.trim()) {
    return "";
  }

  if (issuer === "HackerRank") {
    const descriptions = {
      "SQL (Advanced)":
        "Successfully passed the HackerRank SQL (Advanced) skills certification assessment, demonstrating knowledge of advanced SQL concepts and database querying.",

      "SQL (Intermediate)":
        "Successfully passed the HackerRank SQL (Intermediate) skills certification assessment, demonstrating knowledge of intermediate SQL concepts and database querying.",

      "SQL (Basic)":
        "Successfully passed the HackerRank SQL (Basic) skills certification assessment, demonstrating foundational knowledge of SQL and relational database querying.",

      "REST API (Intermediate)":
        "Successfully passed the HackerRank REST API (Intermediate) skills certification assessment, demonstrating knowledge of REST API concepts and web service integration.",

      "Software Engineer Intern":
        "Earned the HackerRank Software Engineer Intern skills certification by successfully completing the relevant technical skills assessment.",

      "JavaScript (Basic)":
        "Successfully passed the HackerRank JavaScript (Basic) skills certification assessment, demonstrating foundational JavaScript programming knowledge.",

      "React (Basic)":
        "Successfully passed the HackerRank React (Basic) skills certification assessment, demonstrating foundational knowledge of React development.",
    };

    if (descriptions[title]) {
      return descriptions[title];
    }

    return (
      `Successfully completed the HackerRank skills ` +
      `certification assessment in ${title}, ` +
      `demonstrating knowledge of the subject area.`
    );
  }

  if (issuer === "University of Moratuwa") {
    return (
      `Earned a certificate in ${title} from the ` +
      `University of Moratuwa, recognizing successful ` +
      `completion of the relevant learning program.`
    );
  }

  return (
    `Earned a certificate in ${title} issued by ` +
    `${issuer}, recognizing achievement in the ` +
    `relevant subject area.`
  );
}

async function renderPage(page, maxSize = 2600) {
  const originalViewport = page.getViewport({
    scale: 1,
  });

  const scale = Math.min(
    5,
    maxSize / Math.max(
      originalViewport.width,
      originalViewport.height
    )
  );

  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");

  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to render certificate.");
  }

  await page.render({
    canvas,
    canvasContext: context,
    viewport,
  }).promise;

  return canvas;
}

async function createPreview(canvas) {
  const scale = Math.min(
    1,
    1400 / Math.max(
      canvas.width,
      canvas.height
    )
  );

  const preview = document.createElement("canvas");

  preview.width = Math.ceil(canvas.width * scale);
  preview.height = Math.ceil(canvas.height * scale);

  const context = preview.getContext("2d");

  if (!context) {
    throw new Error("Unable to create preview.");
  }

  context.drawImage(
    canvas,
    0,
    0,
    preview.width,
    preview.height
  );

  const blob = await new Promise((resolve, reject) => {
    preview.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(
            new Error("Preview generation failed.")
          );
        }
      },
      "image/png"
    );
  });

  return new File(
    [blob],
    "certificate-preview.png",
    { type: "image/png" }
  );
}

function createCredentialCrop(canvas) {
  const cropped = document.createElement("canvas");

  const sourceX = 0;
  const sourceY = Math.floor(canvas.height * 0.72);

  const sourceWidth = Math.floor(
    canvas.width * 0.65
  );

  const sourceHeight = canvas.height - sourceY;

  cropped.width = sourceWidth * 2;
  cropped.height = sourceHeight * 2;

  const context = cropped.getContext("2d");

  if (!context) return canvas;

  context.fillStyle = "#ffffff";

  context.fillRect(
    0,
    0,
    cropped.width,
    cropped.height
  );

  context.drawImage(
    canvas,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    cropped.width,
    cropped.height
  );

  return cropped;
}

async function recognizeImageText(canvas) {
  let worker;

  try {
    const { createWorker } = await import(
      "tesseract.js"
    );

    worker = await createWorker("eng", 1, {
      logger: (message) => {
        if (message.status === "recognizing text") {
          console.log(
            "Certificate OCR:",
            Math.round(message.progress * 100) + "%"
          );
        }
      },
    });

    const result = await worker.recognize(canvas);

    let text = cleanText(
      result.data.text || ""
    );

    const issuer = detectIssuer(text);

    // Additional OCR pass for small HackerRank IDs.
    if (
      issuer === "HackerRank" &&
      !detectCredentialId(text, issuer)
    ) {
      try {
        const cropped = createCredentialCrop(canvas);

        await worker.setParameters({
          tessedit_pageseg_mode: "6",
        });

        const extraResult =
          await worker.recognize(cropped);

        const extraText = cleanText(
          extraResult.data.text || ""
        );

        text = cleanText(
          `${text} ${extraText}`
        );
      } catch (error) {
        console.warn(
          "Additional credential OCR failed.",
          error
        );
      }
    }

    return text;
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
}

export async function importCertificatePdf(file) {
  if (
    !file ||
    (
      file.type !== "application/pdf" &&
      !/\.pdf$/i.test(file.name)
    )
  ) {
    throw new Error(
      "Please select a PDF certificate."
    );
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error(
      "Maximum PDF size is 10 MB."
    );
  }

  // Load PDF.js only when importing a certificate.
  const pdfjs = await loadPdfLibrary();

  const buffer = await file.arrayBuffer();

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    isEvalSupported: false,
  });

  try {
    const pdf = await loadingTask.promise;

    const textParts = [];
    const annotations = [];

    const pageCount = Math.min(
      pdf.numPages,
      3
    );

    for (
      let pageNumber = 1;
      pageNumber <= pageCount;
      pageNumber++
    ) {
      const page = await pdf.getPage(pageNumber);

      const content = await page.getTextContent();

      textParts.push(
        content.items
          .map((item) => item.str || "")
          .join(" ")
      );

      const links = await page.getAnnotations();

      annotations.push(...links);
    }

    let text = cleanText(
      textParts.join(" ")
    );

    const firstPage = await pdf.getPage(1);

    const canvas = await renderPage(firstPage);

    const previewFile = await createPreview(canvas);

    let extractionMethod = text ? "pdf" : "none";

    const initialIssuer = detectIssuer(text);

    const needsOcr =
      text.length < 80 ||
      !initialIssuer ||
      (
        initialIssuer === "HackerRank" &&
        !detectCredentialId(text, initialIssuer)
      );

    if (needsOcr) {
      try {
        console.log(
          "Starting certificate OCR..."
        );

        const ocrText =
          await recognizeImageText(canvas);

        if (ocrText) {
          text = cleanText(
            `${text} ${ocrText}`
          );

          extractionMethod = "ocr";
        }
      } catch (error) {
        console.warn(
          "OCR failed. Manual entry is available.",
          error
        );
      }
    }

    const title = detectTitle(
      text,
      file.name
    );

    const issuer = detectIssuer(text);

    const credentialId = detectCredentialId(
      text,
      issuer
    );

    const verificationUrl = detectVerificationUrl(
      text,
      annotations,
      issuer,
      credentialId
    );

    return {
      title,
      issuer,

      category: detectCategory(title),

      description: generateDescription(
        title,
        issuer,
        text
      ),

      issue_date: detectDate(text),

      credential_id: credentialId,

      verification_url: verificationUrl,

      pdf_file_name: file.name,

      previewFile,

      extractedText: text,

      hasExtractedText: Boolean(text.trim()),

      extractionMethod,
    };
  } finally {
    await loadingTask.destroy();
  }
}
