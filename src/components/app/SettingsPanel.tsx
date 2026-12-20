import { Monitor, Moon, RotateCcw, Sun, WandSparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn, formatDate } from "@/lib/utils";
import type { Settings } from "@/lib/types";

const THEMES: Array<{
  id: Settings["theme"];
  label: string;
  icon: typeof Sun;
}> = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

interface SettingsPanelProps {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onSaveCurrentAsDefault: () => void;
  onResetData: () => void;
  historyCount: number;
  lastSaved: number | null;
}

export function SettingsPanel({
  settings,
  onChange,
  onSaveCurrentAsDefault,
  onResetData,
  historyCount,
  lastSaved,
}: SettingsPanelProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label className="mb-2 text-xs text-muted-foreground">Theme</Label>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((theme) => {
                const Icon = theme.icon;
                const active = settings.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChange({ theme: theme.id })}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent",
                    )}
                  >
                    <Icon className="size-5" />
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">History limit</Label>
              <span className="text-xs font-medium tabular-nums">{settings.historyLimit}</span>
            </div>
            <Slider
              min={10}
              max={200}
              step={10}
              value={[settings.historyLimit]}
              onValueChange={([value]) => onChange({ historyLimit: value })}
            />
            <p className="text-[11px] text-muted-foreground">
              Older entries are dropped when the list grows past this number.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <label className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-3">
            <div>
              <div className="text-sm font-medium">Save on generate</div>
              <div className="text-xs text-muted-foreground">
                Automatically add generated codes to history.
              </div>
            </div>
            <Switch
              checked={settings.autoSave}
              onCheckedChange={(checked) => onChange({ autoSave: checked })}
            />
          </label>
          <Button variant="outline" className="w-full" onClick={onSaveCurrentAsDefault}>
            <WandSparkles /> Use current style as default
          </Button>
          <Separator />
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Saved codes</span>
              <Badge variant="secondary">{historyCount}</Badge>
            </div>
            <div className="flex justify-between">
              <span>Last saved</span>
              <span>{lastSaved ? formatDate(lastSaved) : "Never"}</span>
            </div>
          </div>
          <Button variant="destructive" className="w-full" onClick={onResetData}>
            <RotateCcw /> Reset all preferences
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
