import * as React from "react";
import { toast } from "sonner";
import { Download, FileUp, RotateCcw, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { saveDataUrl, saveText } from "@/lib/export";
import { generateQrSvg, renderQrPng } from "@/lib/qr";
import { importJsonFile } from "@/lib/storage";
import { TYPE_META } from "@/lib/payload";
import { formatDate, slugify } from "@/lib/utils";
import type { HistoryEntry } from "@/lib/types";

interface HistoryPanelProps {
  history: HistoryEntry[];
  onRestore: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  onImport: (data: unknown) => void;
  onExport: () => void;
}

export function HistoryPanel({
  history,
  onRestore,
  onDelete,
  onClear,
  onImport,
  onExport,
}: HistoryPanelProps) {
  const [query, setQuery] = React.useState("");
  const [confirmClear, setConfirmClear] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const filtered = history.filter((entry) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return (
      entry.label.toLowerCase().includes(needle) ||
      entry.payload.toLowerCase().includes(needle) ||
      TYPE_META[entry.type].label.toLowerCase().includes(needle)
    );
  });

  async function handleImport(file: File) {
    try {
      const data = await importJsonFile(file);
      onImport(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Import failed.");
    }
  }

  async function download(entry: HistoryEntry, format: "png" | "svg") {
    const name = slugify(entry.label, "qr-code");
    const { svg } = generateQrSvg(entry.payload, entry.style);
    if (format === "svg") {
      await saveText(`${name}.svg`, svg);
    } else {
      const png = await renderQrPng(svg, entry.style.size);
      await saveDataUrl(`${name}.png`, png);
    }
  }

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search labels or payloads…"
            className="pl-9"
          />
        </div>
        <Button variant="outline" onClick={() => fileRef.current?.click()}>
          <FileUp /> Import
        </Button>
        <Button variant="outline" onClick={onExport} disabled={!history.length}>
          <Download /> Export JSON
        </Button>
        <Button
          variant="ghost"
          onClick={() => setConfirmClear(true)}
          disabled={!history.length}
          className="text-destructive"
        >
          <Trash2 /> Clear
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleImport(file);
            event.target.value = "";
          }}
        />
      </Card>

      {filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((entry) => (
            <Card key={entry.id} className="animate-fade-in overflow-hidden">
              <div className="flex gap-3 p-4">
                <div className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
                  <img src={entry.thumbnail} alt="" className="size-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="truncate text-sm font-medium">{entry.label}</div>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {TYPE_META[entry.type].label}
                    </Badge>
                  </div>
                  <div className="mt-1 truncate text-xs text-muted-foreground">{entry.payload}</div>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 border-t px-3 py-2">
                <Button variant="ghost" size="sm" onClick={() => onRestore(entry)}>
                  <RotateCcw /> Restore
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Download">
                      <Download />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => void download(entry, "png")}>
                      PNG image
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => void download(entry, "svg")}>
                      SVG vector
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto text-destructive"
                  onClick={() => onDelete(entry.id)}
                  aria-label="Delete entry"
                >
                  <Trash2 />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex min-h-64 flex-col items-center justify-center gap-2 text-center">
          <Search className="size-8 text-muted-foreground" />
          <p className="text-sm font-medium">Nothing here yet</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Generate a code on the Create page and it will appear here automatically.
          </p>
        </Card>
      )}

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all history?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes {history.length} saved codes from this device. Export a JSON backup first
              if you want to keep them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onClear}>Clear history</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

