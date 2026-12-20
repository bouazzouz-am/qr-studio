import { invoke } from "@tauri-apps/api/core";

export interface FileFilter {
  name: string;
  extensions: string[];
}

export const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

function mimeFromFilename(filename: string) {
  if (filename.endsWith(".svg")) return "image/svg+xml";
  if (filename.endsWith(".json")) return "application/json";
  if (filename.endsWith(".zip")) return "application/zip";
  return "image/png";
}

export function browserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function dataUrlToBytes(dataUrl: string) {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export async function saveBytes(
  filename: string,
  bytes: Uint8Array,
  filters: FileFilter[] = [],
) {
  if (isTauri) {
    try {
      const { save } = await import("@tauri-apps/plugin-dialog");
      const path = await save({ defaultPath: filename, filters });
      if (!path) return false;
      await invoke("save_bytes", { path, bytes: Array.from(bytes) });
      return true;
    } catch (error) {
      console.warn("Native save unavailable, using browser download.", error);
    }
  }
  browserDownload(new Blob([new Uint8Array(bytes)], { type: mimeFromFilename(filename) }), filename);
  return true;
}

export async function saveDataUrl(filename: string, dataUrl: string) {
  return saveBytes(filename, dataUrlToBytes(dataUrl), [
    { name: "PNG image", extensions: ["png"] },
  ]);
}

export async function saveText(filename: string, text: string) {
  return saveBytes(filename, new TextEncoder().encode(text), [
    { name: "SVG image", extensions: ["svg"] },
    { name: "JSON file", extensions: ["json"] },
    { name: "Text file", extensions: ["txt"] },
  ]);
}

export async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

export async function copyImage(dataUrl: string) {
  if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
    throw new Error("Image clipboard is not supported in this browser.");
  }
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}

export async function buildZip(
  files: Array<{ name: string; content: string | Uint8Array }>,
) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const file of files) zip.file(file.name, file.content);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export async function saveQrPair(
  baseName: string,
  svg: string,
  pngDataUrl: string,
  format: "png" | "svg" | "both",
) {
  let saved = false;
  if (format === "png" || format === "both") {
    saved = (await saveDataUrl(`${baseName}.png`, pngDataUrl)) || saved;
  }
  if (format === "svg" || format === "both") {
    saved = (await saveText(`${baseName}.svg`, svg)) || saved;
  }
  return saved;
}
