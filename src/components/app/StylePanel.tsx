import * as React from "react";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { CornerStyle, Ecc, ModuleStyle, StyleState } from "@/lib/types";
import { cn } from "@/lib/utils";

const PRESETS: Array<{ name: string; dark: string; light: string }> = [
  { name: "Ink", dark: "#18181b", light: "#ffffff" },
  { name: "Indigo", dark: "#4338ca", light: "#eef2ff" },
  { name: "Forest", dark: "#166534", light: "#f0fdf4" },
  { name: "Sunset", dark: "#9a3412", light: "#fff7ed" },
  { name: "Ocean", dark: "#075985", light: "#f0f9ff" },
  { name: "Rose", dark: "#9d174d", light: "#fff1f2" },
];

interface StylePanelProps {
  style: StyleState;
  onChange: (patch: Partial<StyleState>) => void;
  onLogoUpload: (file: File) => void;
  onReset: () => void;
}

function Row({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        {value && <span className="text-xs font-medium tabular-nums">{value}</span>}
      </div>
      {children}
    </div>
  );
}

export function StylePanel({ style, onChange, onLogoUpload, onReset }: StylePanelProps) {
  const fileRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Appearance</h3>
          <p className="text-xs text-muted-foreground">Fine-tune every pixel.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw /> Reset
        </Button>
      </div>

      <Separator />

      <div className="grid gap-6 sm:grid-cols-2">
        <Row label="Export size" value={`${style.size} px`}>
          <Slider
            min={256}
            max={1024}
            step={64}
            value={[style.size]}
            onValueChange={([value]) => onChange({ size: value })}
          />
        </Row>
        <Row label="Quiet zone" value={`${style.margin} modules`}>
          <Slider
            min={0}
            max={10}
            step={1}
            value={[style.margin]}
            onValueChange={([value]) => onChange({ margin: value })}
          />
        </Row>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Error correction</Label>
          <Select
            value={style.ecc}
            onValueChange={(value) => onChange({ ecc: value as Ecc })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="L">L · 7% recovery</SelectItem>
              <SelectItem value="M">M · 15% recovery</SelectItem>
              <SelectItem value="Q">Q · 25% recovery</SelectItem>
              <SelectItem value="H">H · 30% recovery</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Finder style</Label>
          <Select
            value={style.cornerStyle}
            onValueChange={(value) => onChange({ cornerStyle: value as CornerStyle })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="square">Classic square</SelectItem>
              <SelectItem value="rounded">Rounded</SelectItem>
              <SelectItem value="dot">Circular</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Module style</Label>
          <Select
            value={style.moduleStyle}
            onValueChange={(value) => onChange({ moduleStyle: value as ModuleStyle })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="square">Square</SelectItem>
              <SelectItem value="rounded">Soft squares</SelectItem>
              <SelectItem value="dot">Dots</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <label className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5">
          <span className="text-sm">Transparent background</span>
          <Switch
            checked={style.transparent}
            onCheckedChange={(checked) => onChange({ transparent: checked })}
          />
        </label>
      </div>

      <Separator />

      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground">Color palette</Label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() =>
                onChange({ dark: preset.dark, light: preset.light, transparent: false })
              }
              className={cn(
                "flex items-center gap-2 rounded-full border px-2 py-1 text-xs transition-colors hover:bg-accent",
                style.dark === preset.dark && style.light === preset.light && "border-primary",
              )}
            >
              <span
                className="size-3.5 rounded-full border"
                style={{ background: preset.light }}
              >
                <span
                  className="block size-1.5 translate-x-1 translate-y-1 rounded-full"
                  style={{ background: preset.dark }}
                />
              </span>
              {preset.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Input
              type="color"
              value={style.dark}
              onChange={(event) => onChange({ dark: event.target.value })}
              className="size-9 cursor-pointer p-1"
              aria-label="Foreground color"
            />
            Foreground
          </label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Input
              type="color"
              value={style.light}
              onChange={(event) => onChange({ light: event.target.value })}
              className="size-9 cursor-pointer p-1"
              aria-label="Background color"
            />
            Background
          </label>
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Center logo</Label>
          {style.logoDataUrl && (
            <Button variant="ghost" size="sm" onClick={() => onChange({ logoDataUrl: null })}>
              <Trash2 /> Remove
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onLogoUpload(file);
            event.target.value = "";
          }}
        />
        {style.logoDataUrl ? (
          <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
            <img
              src={style.logoDataUrl}
              alt="Logo preview"
              className="size-10 rounded-md bg-white object-contain p-1"
            />
            <div className="flex-1">
              <div className="text-sm font-medium">Logo added</div>
              <div className="text-xs text-muted-foreground">
                Use a high error correction for reliable scans.
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              Replace
            </Button>
          </div>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => fileRef.current?.click()}>
            <ImagePlus /> Upload an image
          </Button>
        )}
        {style.logoDataUrl && (
          <Row label="Logo size" value={`${Math.round(style.logoScale * 100)}%`}>
            <Slider
              min={0.1}
              max={0.35}
              step={0.01}
              value={[style.logoScale]}
              onValueChange={([value]) => onChange({ logoScale: value })}
            />
          </Row>
        )}
      </div>
    </div>
  );
}
