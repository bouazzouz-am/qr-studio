import { History, QrCode, Rows3, Settings2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { View } from "@/lib/types";

const NAV: Array<{
  id: View;
  label: string;
  icon: typeof QrCode;
  description: string;
}> = [
  { id: "create", label: "Create", icon: QrCode, description: "Your workspace" },
  { id: "batch", label: "Batch", icon: Rows3, description: "Many at once" },
  { id: "history", label: "History", icon: History, description: "Saved codes" },
  { id: "settings", label: "Settings", icon: Settings2, description: "Preferences" },
];

interface AppSidebarProps {
  view: View;
  onViewChange: (view: View) => void;
  historyCount: number;
  native: boolean;
}

export function AppSidebar({ view, onViewChange, historyCount, native }: AppSidebarProps) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r bg-sidebar md:flex">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md">
          <QrCode className="size-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">QR Studio</div>
          <div className="text-[11px] text-muted-foreground">Code generator</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Workspace
        </div>
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={cn(
                "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-sidebar-foreground hover:bg-accent",
              )}
            >
              <Icon className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
              <span className="flex-1">{item.label}</span>
              {item.id === "history" && historyCount > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                  {historyCount}
                </Badge>
              )}
            </button>
          );
        })}
      </nav>

      <div className="m-3 rounded-xl border bg-card/60 p-3">
        <div className="flex items-center gap-2 text-xs font-medium">
          <Sparkles className="size-3.5 text-primary" />
          Pro tip
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Press <kbd className="rounded border bg-background px-1">⌘ K</kbd> to jump anywhere, or{" "}
          <kbd className="rounded border bg-background px-1">⌘ S</kbd> to export a PNG.
        </p>
      </div>

      <div className="flex items-center justify-between border-t px-5 py-4 text-[11px] text-muted-foreground">
        <span>v1.0.0</span>
        <Badge variant={native ? "success" : "outline"} className="h-5 text-[10px]">
          {native ? "Native app" : "Browser"}
        </Badge>
      </div>
    </aside>
  );
}
