import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SHORTCUTS = [
  { keys: ["⌘ / Ctrl", "K"], action: "Open command palette" },
  { keys: ["⌘ / Ctrl", "Enter"], action: "Generate and save current code" },
  { keys: ["⌘ / Ctrl", "S"], action: "Export as PNG" },
  { keys: ["⌘ / Ctrl", "Shift", "S"], action: "Export as SVG" },
  { keys: ["⌘ / Ctrl", "Shift", "C"], action: "Copy image to clipboard" },
  { keys: ["?"], action: "Show this help" },
  { keys: ["Esc"], action: "Close dialogs" },
];

interface ShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShortcutsDialog({ open, onOpenChange }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Move faster without leaving the keyboard.</DialogDescription>
        </DialogHeader>
        <div className="divide-y rounded-lg border">
          {SHORTCUTS.map((shortcut) => (
            <div
              key={shortcut.action}
              className="flex items-center justify-between gap-4 px-3 py-2.5 text-sm"
            >
              <span className="text-muted-foreground">{shortcut.action}</span>
              <span className="flex items-center gap-1">
                {shortcut.keys.map((key) => (
                  <kbd
                    key={key}
                    className="rounded border bg-muted px-1.5 py-0.5 text-[11px] font-medium"
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
