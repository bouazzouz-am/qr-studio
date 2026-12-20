import { create } from "qrcode";
import { payloadBytes } from "./payload";
import type { StyleState } from "./types";

const MAX_BYTES = 2953;

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function isFinderArea(x: number, y: number, size: number) {
  return (
    (x < 7 && y < 7) ||
    (x >= size - 7 && y < 7) ||
    (x < 7 && y >= size - 7)
  );
}

function finderShape(
  x: number,
  y: number,
  style: StyleState["cornerStyle"],
  dark: string,
  light: string,
) {
  if (style === "square") {
    return [
      `<rect x="${x}" y="${y}" width="7" height="7" fill="${dark}"/>`,
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="${light}"/>`,
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="${dark}"/>`,
    ].join("");
  }
  if (style === "rounded") {
    return [
      `<rect x="${x}" y="${y}" width="7" height="7" rx="1.7" fill="${dark}"/>`,
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.2" fill="${light}"/>`,
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.7" fill="${dark}"/>`,
    ].join("");
  }
  return [
    `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="3.5" fill="${dark}"/>`,
    `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="2.5" fill="${light}"/>`,
    `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="1.5" fill="${dark}"/>`,
  ].join("");
}

export interface GeneratedQr {
  svg: string;
  version: number;
  moduleCount: number;
  bytes: number;
}

export function generateQrSvg(payload: string, style: StyleState): GeneratedQr {
  const bytes = payloadBytes(payload);
  if (!payload) throw new Error("There is nothing to encode yet.");
  if (bytes > MAX_BYTES) {
    throw new Error(`Payload is too large (${bytes} bytes). QR codes hold up to ${MAX_BYTES} bytes.`);
  }

  const qr = create(payload, { errorCorrectionLevel: style.ecc });
  const matrix = qr.modules;
  const count = matrix.size;
  const quiet = style.margin;
  const total = count + quiet * 2;
  const dark = escapeAttr(style.dark);
  const light = escapeAttr(style.light);

  const squarePath: string[] = [];
  const shapedModules: string[] = [];

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (!matrix.get(row, col) || isFinderArea(col, row, count)) continue;
      if (style.moduleStyle === "square") {
        squarePath.push(`M${col} ${row}h1v1h-1z`);
      } else if (style.moduleStyle === "dot") {
        shapedModules.push(
          `<circle cx="${col + 0.5}" cy="${row + 0.5}" r="0.5" fill="${dark}"/>`,
        );
      } else {
        shapedModules.push(
          `<rect x="${col}" y="${row}" width="1" height="1" rx="0.3" fill="${dark}"/>`,
        );
      }
    }
  }

  const corners = [
    finderShape(0, 0, style.cornerStyle, dark, light),
    finderShape(count - 7, 0, style.cornerStyle, dark, light),
    finderShape(0, count - 7, style.cornerStyle, dark, light),
  ].join("");

  const background = style.transparent
    ? ""
    : `<rect width="${total}" height="${total}" fill="${light}"/>`;

  const logoSize = style.logoDataUrl ? count * style.logoScale : 0;
  const logo = style.logoDataUrl
    ? [
        `<rect x="${count / 2 - logoSize / 2 - 0.35}" y="${
          count / 2 - logoSize / 2 - 0.35
        }" width="${logoSize + 0.7}" height="${logoSize + 0.7}" rx="${
          logoSize * 0.18
        }" fill="${light}"/>`,
        `<image href="${style.logoDataUrl}" x="${count / 2 - logoSize / 2}" y="${
          count / 2 - logoSize / 2
        }" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`,
      ].join("")
    : "";

  const rendering =
    style.moduleStyle === "square" && style.cornerStyle === "square"
      ? "crispEdges"
      : "geometricPrecision";

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${style.size}" height="${style.size}" viewBox="0 0 ${total} ${total}" shape-rendering="${rendering}">`,
    background,
    `<g transform="translate(${quiet} ${quiet})">`,
    squarePath.length ? `<path fill="${dark}" d="${squarePath.join("")}"/>` : "",
    shapedModules.join(""),
    corners,
    logo,
    "</g>",
    "</svg>",
  ].join("");

  return { svg, version: qr.version, moduleCount: count, bytes };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not render the QR image."));
    image.src = src;
  });
}

export async function renderQrPng(svg: string, size: number) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const image = await loadImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available in this browser.");
    context.drawImage(image, 0, 0, size, size);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function makeThumbnail(svg: string) {
  return renderQrPng(svg, 96);
}

export async function verifyQr(svg: string, payload: string) {
  const png = await renderQrPng(svg, 512);
  const image = await loadImage(png);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return { ok: false, decoded: null as string | null };
  // Transparent codes are decoded against white, just like a printed label.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, 512, 512);
  context.drawImage(image, 0, 0, 512, 512);
  const imageData = context.getImageData(0, 0, 512, 512);
  const { default: jsQR } = await import("jsqr");
  const decoded = jsQR(imageData.data, 512, 512, {
    inversionAttempts: "attemptBoth",
  });
  return {
    ok: decoded?.data === payload,
    decoded: decoded?.data ?? null,
  };
}
