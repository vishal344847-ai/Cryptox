const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  APP_BASE_URL,
  UPLOAD_STORAGE_MODE,
  PUBLIC_ASSET_BASE_URL,
} = require("./runtime-config");

const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function getFileExtension(mimeType = "") {
  if (mimeType.includes("png")) {
    return "png";
  }

  if (mimeType.includes("webp")) {
    return "webp";
  }

  return "jpg";
}

function parseDataUri(dataUri) {
  const match = /^data:(.+);base64,(.+)$/.exec(dataUri || "");

  if (!match) {
    return null;
  }

  return {
    mimeType: match[1],
    base64: match[2],
  };
}

function buildPublicAssetUrl(request, relativePath) {
  const baseUrl =
    PUBLIC_ASSET_BASE_URL ||
    APP_BASE_URL ||
    `${request.socket.encrypted ? "https" : "http"}://${request.headers.host}`;

  return `${baseUrl}${relativePath}`;
}

function sanitizeCategory(category) {
  return (category || "general").replace(/[^a-z0-9-_]/gi, "").toLowerCase() || "general";
}

async function saveBase64Asset(request, dataUri, category = "general") {
  if (UPLOAD_STORAGE_MODE !== "local") {
    throw new Error("Configured upload storage mode is not supported yet.");
  }

  const parsed = parseDataUri(dataUri);

  if (!parsed) {
    throw new Error("A valid base64 data URI is required.");
  }

  ensureUploadsDir();

  const folderName = sanitizeCategory(category);
  const targetDir = path.join(UPLOADS_DIR, folderName);

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const extension = getFileExtension(parsed.mimeType);
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const absolutePath = path.join(targetDir, fileName);

  fs.writeFileSync(absolutePath, Buffer.from(parsed.base64, "base64"));

  const relativePath = `/uploads/${folderName}/${fileName}`;

  return {
    relativePath,
    url: buildPublicAssetUrl(request, relativePath),
  };
}

function tryResolveAssetUrl(request, value) {
  if (!value) {
    return "";
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:")
  ) {
    return value;
  }

  if (value.startsWith("/uploads/")) {
    return buildPublicAssetUrl(request, value);
  }

  return value;
}

function readUploadedFile(relativePath) {
  if (!relativePath.startsWith("/uploads/")) {
    return null;
  }

  const normalized = relativePath.replace("/uploads/", "");
  const absolutePath = path.join(UPLOADS_DIR, normalized);

  if (!absolutePath.startsWith(UPLOADS_DIR) || !fs.existsSync(absolutePath)) {
    return null;
  }

  const extension = path.extname(absolutePath).toLowerCase();
  const mimeType =
    extension === ".png"
      ? "image/png"
      : extension === ".webp"
        ? "image/webp"
        : "image/jpeg";

  return {
    absolutePath,
    mimeType,
  };
}

module.exports = {
  saveBase64Asset,
  tryResolveAssetUrl,
  readUploadedFile,
};
