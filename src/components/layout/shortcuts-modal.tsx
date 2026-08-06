"use client";

import { Modal } from "@/components/ui/modal";

const shortcuts = [
  { keys: ["N"], description: "Add new expense" },
  { keys: ["/"], description: "Focus search" },
  { keys: ["?"], description: "Show keyboard shortcuts" },
  { keys: ["Esc"], description: "Close modal / dialog" },
];

export function ShortcutsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Keyboard shortcuts"
      description="Work faster without leaving the keyboard"
    >
      <ul className="space-y-3">
        {shortcuts.map((s) => (
          <li
            key={s.description}
            className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-3"
          >
            <span className="text-sm text-muted-foreground">{s.description}</span>
            <span className="flex gap-1">
              {s.keys.map((k) => (
                <kbd
                  key={k}
                  className="min-w-[1.75rem] rounded-md border border-border bg-muted px-2 py-1 text-center font-mono text-xs font-medium"
                >
                  {k}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
