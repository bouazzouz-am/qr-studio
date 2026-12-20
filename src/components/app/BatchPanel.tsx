import * as React from "react";
import { toast } from "sonner";
import { Download, FileArchive, Play, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { buildZip, dataUrlToBytes, saveBytes, saveDataUrl } from "@/lib/export";
import { generateQrSvg, renderQrPng } from "@/lib/qr";
import { slugify } from "@/lib/utils";
import type { BatchItem, StyleState } from "@/lib/types";

const EXAMPLE = [
  "Website = https://example.com",
  "Contact = https://example.com/contact",
  "Portfolio = https://example.com/work",
  "Pricing = https://example.com/pricing",
].join("\n");

function parseLines(input: string) {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const match = line.match(/^(.+?)\s*(?:=|=>|,|\t)\s*(\S.*)$/);
      if (match) return { label: match[1].trim(), payload: match[2].trim() };
      return { label: `Code ${index + 1}`, payload: line };
    });
}

interface BatchPanelProps {
  style: StyleState;
}

export function BatchPanel({ style }: BatchPanelProps) {
  const [input, setInput] = React.useState(EXAMPLE);
  const [items, setItems] = React.useState<BatchItem[]>([]);
  const [format, setFormat] = React.useState<"png" | "svg">("png");
  const [archiveName, setArchiveName] = React.useState("qr-codes");
  const [busy, setBusy] = React.useState(false);

  const parsed = React.useMemo(() => parseLines(input), [input]);

  async function generate() {
    if (!parsed.length) {
      toast.error("Add at least one line to generate.");
      return;
    }
    setBusy(true);
    const results: BatchItem[] = [];
    for (const entry of parsed) {
      try {
        const generated = generateQrSvg(entry.payload, style);
        results.push({
          id: `${Date.now()}-${results.length}`,
          label: entry.label,
          payload: entry.payload,
          svg: generated.svg,
        });
      } catch (error) {
        results.push({
          id: `${Date.now()}-${results.length}`,
          label: entry.label,
          payload: entry.payload,
          svg: "",
          error: error instanceof Error ? error.message : "Could not generate this code.",
        });
      }
    }
    setItems(results);
    setBusy(false);
    const failed = results.filter((item) => item.error).length;
    if (failed) toast.warning(`Generated ${results.length - failed} codes, ${failed} failed.`);
    else toast.success(`Generated ${results.length} codes.`);
  }

  async function downloadAll() {
    if (!items.length) return;
    setBusy(true);
    try {
      const files: Array<{ name: string; content: string | Uint8Array }> = [];
      const used = new Set<string>();
      for (const [index, item] of items.entries()) {
        if (item.error) continue;
        let name = slugify(item.label, `code-${index + 1}`);
        while (used.has(name)) name = `${name}-${index + 1}`;
        used.add(name);
        if (format === "svg") {
          files.push({ name: `${name}.svg`, content: item.svg });
        } else {
          const png = await renderQrPng(item.svg, style.size);
          files.push({ name: `${name}.png`, content: dataUrlToBytes(png) });
        }
      }
      files.push({
        name: "manifest.json",
        content: JSON.stringify(
          items.map(({ label, payload, error }) => ({ label, payload, error })),
          null,
          2,
        ),
      });
      const content = await buildZip(files);
      const saved = await saveBytes(`${slugify(archiveName, "qr-codes")}.zip`, content, [
        { name: "ZIP archive", extensions: ["zip"] },
      ]);
      if (saved) toast.success("Archive saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create the archive.");
    } finally {
      setBusy(false);
    }
  }

  async function downloadOne(item: BatchItem) {
    if (item.error) return;
    const name = slugify(item.label, "qr-code");
    if (format === "svg") {
      const blob = new Blob([item.svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${name}.svg`;
      link.click();
      URL.revokeObjectURL(url);
    } else {
      const png = await renderQrPng(item.svg, style.size);
      await saveDataUrl(`${name}.png`, png);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <Card className="lg:sticky lg:top-6 lg:self-start">
        <CardHeader>
          <CardTitle className="text-sm">Your list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            One code per line. Use <code className="rounded bg-muted px-1">Label = value</code> to
            name files automatically.
          </p>
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="min-h-56 font-mono text-xs leading-relaxed scrollbar-thin"
            placeholder="Label = https://example.com"
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{parsed.length} entries detected</span>
            <Button variant="link" size="sm" onClick={() => setInput(EXAMPLE)}>
              <Sparkles /> Load example
            </Button>
          </div>
          <Button className="w-full" onClick={generate} disabled={busy}>
            <Play /> {busy ? "Working…" : "Generate batch"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardContent className="flex flex-wrap items-end gap-3 pt-5">
            <div className="min-w-40 flex-1 space-y-2">
              <Label className="text-xs text-muted-foreground">Archive name</Label>
              <Input value={archiveName} onChange={(event) => setArchiveName(event.target.value)} />
            </div>
            <div className="w-36 space-y-2">
              <Label className="text-xs text-muted-foreground">File format</Label>
              <Select value={format} onValueChange={(value) => setFormat(value as "png" | "svg")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="png">PNG</SelectItem>
                  <SelectItem value="svg">SVG</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={downloadAll} disabled={!items.length || busy}>
              <FileArchive /> Download all
            </Button>
            <Button
              variant="ghost"
              onClick={() => setItems([])}
              disabled={!items.length}
              aria-label="Clear results"
            >
              <Trash2 />
            </Button>
          </CardContent>
        </Card>

        {items.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item, index) => (
              <Card key={item.id} className="animate-fade-in overflow-hidden">
                <div className="flex items-center gap-3 p-3">
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-md bg-white">
                    {item.svg ? (
                      <img
                        src={`data:image/svg+xml;utf8,${encodeURIComponent(item.svg)}`}
                        alt={item.label}
                        className="size-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-destructive">!</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{item.label}</div>
                    <div className="truncate text-xs text-muted-foreground">{item.payload}</div>
                    <Badge variant={item.error ? "destructive" : "success"} className="mt-1.5 h-4 text-[10px]">
                      {item.error ? "Failed" : `Code ${index + 1}`}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => void downloadOne(item)}
                    disabled={Boolean(item.error)}
                    aria-label={`Download ${item.label}`}
                  >
                    <Download />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="flex min-h-64 flex-col items-center justify-center gap-2 text-center">
            <FileArchive className="size-8 text-muted-foreground" />
            <p className="text-sm font-medium">No batch generated yet</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Add a list on the left, then generate to see all your codes here.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
