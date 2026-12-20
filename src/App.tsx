import * as React from "react";
import { toast } from "sonner";
import {
  Aperture,
  Clipboard,
  Download,
  FileCode2,
  FileImage,
  History,
  Keyboard,
  Moon,
  Rows3,
  RotateCcw,
  ScanLine,
  Settings2,
  Sun,
} from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AppSidebar } from "@/components/app/AppSidebar";
import { AppHeader } from "@/components/app/AppHeader";
import { CreatePanel } from "@/components/app/CreatePanel";
import type { ExportFormat } from "@/components/app/QrPreview";
import { BatchPanel } from "@/components/app/BatchPanel";
import { HistoryPanel } from "@/components/app/HistoryPanel";
import { SettingsPanel } from "@/components/app/SettingsPanel";
import { CommandPalette, type CommandAction } from "@/components/app/CommandPalette";
import { ShortcutsDialog } from "@/components/app/ShortcutsDialog";
import { defaultForm, payloadLabel, validateForm, buildPayload } from "@/lib/payload";
import { generateQrSvg, makeThumbnail, renderQrPng, verifyQr } from "@/lib/qr";
import {
  DEFAULT_SETTINGS,
  DEFAULT_STYLE,
  exportJson,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
} from "@/lib/storage";
import { copyImage, copyText, isTauri, saveQrPair } from "@/lib/export";
import { slugify } from "@/lib/utils";
import type { FormState, HistoryEntry, Settings, StyleState, View } from "@/lib/types";

export default function App() {
  const [settings, setSettings] = React.useState<Settings>(loadSettings);
  const [style, setStyle] = React.useState<StyleState>(() => settings.defaultStyle);
  const [form, setForm] = React.useState<FormState>(defaultForm);
  const [history, setHistory] = React.useState<HistoryEntry[]>(loadHistory);
  const [view, setView] = React.useState<View>("create");
  const [generated, setGenerated] = React.useState<ReturnType<typeof generateQrSvg> | null>(null);
  const [png, setPng] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [verify, setVerify] = React.useState<{ ok: boolean; decoded: string | null } | null>(null);
  const [lastSaved, setLastSaved] = React.useState<number | null>(null);
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const [systemDark, setSystemDark] = React.useState(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false,
  );

  const payload = React.useMemo(() => buildPayload(form), [form]);
  const validation = validateForm(form);
  const resolvedTheme =
    settings.theme === "system" ? (systemDark ? "dark" : "light") : settings.theme;

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  React.useEffect(() => saveSettings(settings), [settings]);
  React.useEffect(() => saveHistory(history), [history]);

  React.useEffect(() => {
    setHistory((current) =>
      current.length > settings.historyLimit ? current.slice(0, settings.historyLimit) : current,
    );
  }, [settings.historyLimit]);

  // Live preview: regenerate whenever the payload or appearance changes.
  React.useEffect(() => {
    let cancelled = false;
    setVerify(null);
    if (!payload || validation) {
      setGenerated(null);
      setPng(null);
      setError(null);
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    const timer = window.setTimeout(async () => {
      try {
        const result = generateQrSvg(payload, style);
        const image = await renderQrPng(result.svg, style.size);
        if (!cancelled) {
          setGenerated(result);
          setPng(image);
          setError(null);
        }
      } catch (cause) {
        if (!cancelled) {
          setGenerated(null);
          setPng(null);
          setError(cause instanceof Error ? cause.message : "Could not generate the code.");
        }
      } finally {
        if (!cancelled) setIsGenerating(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [payload, style, validation]);

  function updateForm(patch: Partial<FormState>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  function updateStyle(patch: Partial<StyleState>) {
    setStyle((current) => ({ ...current, ...patch }));
  }

  function updateSettings(patch: Partial<Settings>) {
    setSettings((current) => ({ ...current, ...patch }));
  }

  function handleLogoUpload(file: File) {
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Please choose an image smaller than 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const source = String(reader.result);
      try {
        // Flatten SVG logos to PNG so they render inside the exported QR image.
        if (file.type === "image/svg+xml") {
          const image = new Image();
          await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () => reject(new Error("Could not read that SVG."));
            image.src = source;
          });
          const canvas = document.createElement("canvas");
          canvas.width = 256;
          canvas.height = 256;
          canvas.getContext("2d")?.drawImage(image, 0, 0, 256, 256);
          updateStyle({ logoDataUrl: canvas.toDataURL("image/png") });
        } else {
          updateStyle({ logoDataUrl: source });
        }
      } catch {
        toast.error("Could not process that image.");
      }
    };
    reader.onerror = () => toast.error("Could not read that image.");
    reader.readAsDataURL(file);
  }

  async function generateAndSave() {
    if (validation) {
      toast.error(validation);
      return;
    }
    try {
      const result = generateQrSvg(payload, style);
      const image = await renderQrPng(result.svg, style.size);
      setGenerated(result);
      setPng(image);

      if (settings.autoSave) {
        const thumbnail = await makeThumbnail(result.svg);
        const createdAt = Date.now();
        const entry: HistoryEntry = {
          id: `${createdAt}-${Math.random().toString(36).slice(2, 7)}`,
          type: form.type,
          label: payloadLabel(form),
          payload,
          form: { ...form },
          style: { ...style },
          thumbnail,
          createdAt,
        };
        setHistory((current) => [entry, ...current].slice(0, settings.historyLimit));
        setLastSaved(createdAt);
        toast.success("Generated and saved to history");
      } else {
        toast.success("Code generated");
      }
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Generation failed.");
    }
  }

  async function handleSave(format: ExportFormat) {
    if (!generated || !png) {
      toast.error("Generate a code first.");
      return;
    }
    try {
      const saved = await saveQrPair(slugify(payloadLabel(form)), generated.svg, png, format);
      if (saved) {
        toast.success(
          format === "both" ? "PNG and SVG exported" : `${format.toUpperCase()} exported`,
        );
      }
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Export failed.");
    }
  }

  async function handleCopyImage() {
    if (!png) return;
    try {
      await copyImage(png);
      toast.success("Image copied to clipboard");
    } catch {
      toast.error("Clipboard images are not available here. Try exporting instead.");
    }
  }

  async function handleCopyPayload() {
    if (!payload) return;
    try {
      await copyText(payload);
      toast.success("Payload copied");
    } catch {
      toast.error("Could not access the clipboard.");
    }
  }

  async function handleVerify() {
    if (!generated) {
      toast.error("Generate a code first.");
      return;
    }
    try {
      const result = await verifyQr(generated.svg, payload);
      setVerify(result);
      if (result.ok) toast.success("Scanner read the code back perfectly");
      else toast.error("Scanner could not read the original payload");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Verification failed.");
    }
  }

  function restoreEntry(entry: HistoryEntry) {
    setForm({ ...defaultForm(), ...entry.form });
    setStyle({ ...DEFAULT_STYLE, ...entry.style });
    setView("create");
    toast.success("Restored to the editor");
  }

  function deleteEntry(id: string) {
    setHistory((current) => current.filter((entry) => entry.id !== id));
    toast.success("Entry removed");
  }

  function importHistory(data: unknown) {
    if (!Array.isArray(data)) {
      toast.error("That file does not contain a history list.");
      return;
    }
    const entries = data
      .filter((entry): entry is HistoryEntry => Boolean(entry && typeof entry === "object"))
      .map((entry) => ({
        ...entry,
        form: { ...defaultForm(), ...entry.form },
        style: { ...DEFAULT_STYLE, ...entry.style },
      }));
    setHistory((current) => [...entries, ...current].slice(0, settings.historyLimit));
    toast.success(`Imported ${entries.length} entries`);
  }

  function resetPreferences() {
    setSettings(DEFAULT_SETTINGS);
    setStyle(DEFAULT_STYLE);
    toast.success("Preferences reset");
  }

  // Keep the latest callbacks available to the global key handler.
  const actionsRef = React.useRef({
    generate: () => void generateAndSave(),
    save: (format: ExportFormat) => void handleSave(format),
    copyImage: () => void handleCopyImage(),
  });
  actionsRef.current = {
    generate: () => void generateAndSave(),
    save: (format) => void handleSave(format),
    copyImage: () => void handleCopyImage(),
  };

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const meta = event.metaKey || event.ctrlKey;
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        Boolean(target?.isContentEditable);

      if (meta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      } else if (meta && event.key === "Enter") {
        event.preventDefault();
        actionsRef.current.generate();
      } else if (meta && event.key.toLowerCase() === "s") {
        event.preventDefault();
        actionsRef.current.save(event.shiftKey ? "svg" : "png");
      } else if (meta && event.shiftKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        actionsRef.current.copyImage();
      } else if (event.key === "?" && !typing && !meta) {
        setShortcutsOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const commandActions: CommandAction[] = [
    { id: "create", label: "Go to Create", group: "Navigate", icon: Aperture, onSelect: () => setView("create") },
    { id: "batch", label: "Go to Batch generator", group: "Navigate", icon: Rows3, onSelect: () => setView("batch") },
    { id: "history", label: "Go to History", group: "Navigate", icon: History, onSelect: () => setView("history") },
    { id: "settings", label: "Go to Settings", group: "Navigate", icon: Settings2, onSelect: () => setView("settings") },
    {
      id: "generate",
      label: "Generate and save code",
      group: "Actions",
      icon: RotateCcw,
      shortcut: "⌘↵",
      onSelect: () => void generateAndSave(),
    },
    {
      id: "verify",
      label: "Verify scan",
      group: "Actions",
      icon: ScanLine,
      onSelect: () => void handleVerify(),
    },
    {
      id: "copy-payload",
      label: "Copy payload",
      group: "Actions",
      icon: Clipboard,
      onSelect: () => void handleCopyPayload(),
    },
    {
      id: "png",
      label: "Export as PNG",
      group: "Export",
      icon: FileImage,
      shortcut: "⌘S",
      onSelect: () => void handleSave("png"),
    },
    {
      id: "svg",
      label: "Export as SVG",
      group: "Export",
      icon: FileCode2,
      shortcut: "⌘⇧S",
      onSelect: () => void handleSave("svg"),
    },
    {
      id: "image",
      label: "Copy image to clipboard",
      group: "Export",
      icon: Download,
      shortcut: "⌘⇧C",
      onSelect: () => void handleCopyImage(),
    },
    {
      id: "theme",
      label: "Toggle dark mode",
      group: "Appearance",
      icon: resolvedTheme === "dark" ? Sun : Moon,
      onSelect: () => updateSettings({ theme: resolvedTheme === "dark" ? "light" : "dark" }),
    },
    {
      id: "shortcuts",
      label: "Show keyboard shortcuts",
      group: "Appearance",
      icon: Keyboard,
      shortcut: "?",
      onSelect: () => setShortcutsOpen(true),
    },
  ];

  return (
    <TooltipProvider>
      <div className="flex h-full overflow-hidden bg-background">
        <AppSidebar
          view={view}
          onViewChange={setView}
          historyCount={history.length}
          native={isTauri}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader
            view={view}
            onViewChange={setView}
            theme={settings.theme}
            onThemeChange={(theme) => updateSettings({ theme })}
            onOpenCommand={() => setCommandOpen(true)}
            onOpenShortcuts={() => setShortcutsOpen(true)}
          />

          <main className="scrollbar-thin flex-1 overflow-y-auto p-4 md:p-6">
            {view === "create" && (
              <CreatePanel
                form={form}
                onFormChange={updateForm}
                style={style}
                onStyleChange={updateStyle}
                payload={payload}
                generated={generated}
                png={png}
                error={error}
                isGenerating={isGenerating}
                verify={verify}
                onGenerate={() => void generateAndSave()}
                onSave={(format) => void handleSave(format)}
                onCopyImage={() => void handleCopyImage()}
                onCopyPayload={() => void handleCopyPayload()}
                onVerify={() => void handleVerify()}
                onZoom={() => setZoomOpen(true)}
                onLogoUpload={handleLogoUpload}
                onResetStyle={() => {
                  setStyle(settings.defaultStyle);
                  toast.success("Style reset");
                }}
              />
            )}
            {view === "batch" && <BatchPanel style={style} />}
            {view === "history" && (
              <HistoryPanel
                history={history}
                onRestore={restoreEntry}
                onDelete={deleteEntry}
                onClear={() => {
                  setHistory([]);
                  toast.success("History cleared");
                }}
                onImport={importHistory}
                onExport={() =>
                  exportJson(history, `qr-studio-history-${new Date().toISOString().slice(0, 10)}.json`)
                }
              />
            )}
            {view === "settings" && (
              <SettingsPanel
                settings={settings}
                onChange={updateSettings}
                onSaveCurrentAsDefault={() => {
                  updateSettings({ defaultStyle: style });
                  toast.success("Current style saved as default");
                }}
                onResetData={resetPreferences}
                historyCount={history.length}
                lastSaved={lastSaved}
              />
            )}
          </main>
        </div>
      </div>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        actions={commandActions}
      />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Full preview</DialogTitle>
            <DialogDescription className="sr-only">Enlarged QR code preview.</DialogDescription>
          </DialogHeader>
          <div
            className={`flex items-center justify-center rounded-lg p-6 ${style.transparent ? "checkerboard" : "bg-white"}`}
          >
            {png && (
              <img src={png} alt="Large QR code" className="max-h-[55vh] w-auto object-contain" />
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => void handleCopyImage()}>
              <Clipboard /> Copy
            </Button>
            <Button onClick={() => void handleSave("png")}>
              <Download /> Download
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster theme={resolvedTheme} />
    </TooltipProvider>
  );
}
