import {
  Clipboard,
  Copy,
  Download,
  FileCode2,
  Image as ImageIcon,
  Maximize2,
  RefreshCw,
  ScanLine,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { GeneratedQr } from "@/lib/qr";

export type ExportFormat = "png" | "svg" | "both";

interface QrPreviewProps {
  payload: string;
  generated: GeneratedQr | null;
  png: string | null;
  error: string | null;
  isGenerating: boolean;
  transparent: boolean;
  verify: { ok: boolean; decoded: string | null } | null;
  onGenerate: () => void;
  onSave: (format: ExportFormat) => void;
  onCopyImage: () => void;
  onCopyPayload: () => void;
  onVerify: () => void;
  onZoom: () => void;
}

export function QrPreview({
  payload,
  generated,
  png,
  error,
  isGenerating,
  transparent,
  verify,
  onGenerate,
  onSave,
  onCopyImage,
  onCopyPayload,
  onVerify,
  onZoom,
}: QrPreviewProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b py-4">
        <div>
          <CardTitle className="text-sm">Live preview</CardTitle>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Download /> Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onSave("png")}>
              <ImageIcon /> PNG image
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSave("svg")}>
              <FileCode2 /> SVG vector
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSave("both")}>
              <Download /> Both formats
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="p-0">
        <div
          className={cn(
            "relative flex min-h-72 items-center justify-center p-6",
            transparent && "checkerboard",
          )}
        >
          {error ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <XCircle className="size-8 text-destructive" />
              <p className="max-w-xs text-sm text-destructive">{error}</p>
            </div>
          ) : png ? (
            <button
              type="button"
              onClick={onZoom}
              className="group relative rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Enlarge preview"
            >
              <img
                src={png}
                alt="Generated QR code"
                className="size-56 rounded-md object-contain shadow-lg transition-transform group-hover:scale-[1.02] md:size-64"
              />
              <span className="absolute bottom-2 right-2 rounded-md bg-black/60 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <Maximize2 className="size-4" />
              </span>
            </button>
          ) : (
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <div
                className={cn(
                  "size-12 rounded-full border-4 border-muted border-t-primary",
                  isGenerating && "animate-spin",
                )}
              />
              <span className="text-xs">{isGenerating ? "Rendering…" : "Waiting for input"}</span>
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            {generated && (
              <>
                <Badge variant="secondary">Version {generated.version}</Badge>
                <Badge variant="secondary">{generated.moduleCount}×{generated.moduleCount}</Badge>
                <Badge variant="secondary">{generated.bytes} bytes</Badge>
              </>
            )}
            {verify && (
              <Badge variant={verify.ok ? "success" : "destructive"}>
                {verify.ok ? "Scan verified" : "Scan mismatch"}
              </Badge>
            )}
          </div>

          <div className="rounded-md border bg-muted/30 p-3">
            <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Encoded payload
            </div>
            <code className="block max-h-20 overflow-auto break-all font-mono text-[11px] leading-relaxed scrollbar-thin">
              {payload || "—"}
            </code>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={onGenerate}>
              <RefreshCw /> Generate & save
            </Button>
            <Button variant="outline" onClick={onVerify}>
              <ScanLine /> Verify scan
            </Button>
            <Button variant="ghost" size="sm" onClick={onCopyPayload}>
              <Clipboard /> Copy payload
            </Button>
            <Button variant="ghost" size="sm" onClick={onCopyImage}>
              <Copy /> Copy image
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

