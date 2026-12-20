import { Keyboard, Monitor, Moon, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Settings, View } from "@/lib/types";

const COPY: Record<View, { title: string; description: string }> = {
  create: {
    title: "Create a code",
    description: "Turn links, contacts, Wi-Fi and more into scannable QR codes.",
  },
  batch: {
    title: "Batch generator",
    description: "Generate a whole set of codes from a list in seconds.",
  },
  history: {
    title: "History",
    description: "Revisit, restore and export everything you have made.",
  },
  settings: {
    title: "Settings",
    description: "Tune the studio to match the way you work.",
  },
};

interface AppHeaderProps {
  view: View;
  onViewChange: (view: View) => void;
  theme: Settings["theme"];
  onThemeChange: (theme: Settings["theme"]) => void;
  onOpenCommand: () => void;
  onOpenShortcuts: () => void;
}

export function AppHeader({
  view,
  onViewChange,
  theme,
  onThemeChange,
  onOpenCommand,
  onOpenShortcuts,
}: AppHeaderProps) {
  const copy = COPY[view];
  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-6">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-semibold tracking-tight">{copy.title}</h1>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{copy.description}</p>
      </div>

      <nav className="flex items-center gap-1 md:hidden">
        {(["create", "batch", "history", "settings"] as View[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onViewChange(item)}
            className={cn(
              "rounded-md px-2 py-1 text-xs font-medium capitalize",
              view === item ? "bg-primary/10 text-primary" : "text-muted-foreground",
            )}
          >
            {item}
          </button>
        ))}
      </nav>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" onClick={onOpenCommand} aria-label="Open command palette">
            <Search />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Search actions · ⌘K</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="hidden sm:inline-flex"
            onClick={onOpenShortcuts}
            aria-label="Keyboard shortcuts"
          >
            <Keyboard />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Keyboard shortcuts · ?</TooltipContent>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Change theme">
            <ThemeIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onThemeChange("light")}>
            <Sun /> Light
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onThemeChange("dark")}>
            <Moon /> Dark
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onThemeChange("system")}>
            <Monitor /> System
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
