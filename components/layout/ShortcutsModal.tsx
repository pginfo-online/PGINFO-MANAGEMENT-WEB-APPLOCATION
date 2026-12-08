"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Keyboard, X } from "lucide-react";
import { useUiStore } from "@/lib/store";

const GLOBAL_SHORTCUTS = [
  { keys: ["⌘", "K"], desc: "Search anything across workspace" },
  { keys: ["↑", "↓"], desc: "Move through search results" },
  { keys: ["Enter"], desc: "Open selected search result" },
  { keys: ["⌘", "/"], desc: "Show keyboard shortcuts" },
];

const LIST_SHORTCUTS = [
  { keys: ["⌘", "F"], desc: "Find in list / focus table search" },
  { keys: ["⌥", "←"], desc: "Switch to previous property" },
  { keys: ["⌥", "→"], desc: "Switch to next property" },
];

export default function ShortcutsModal() {
  const { isShortcutsOpen, setShortcutsOpen } = useUiStore();

  return (
    <Dialog.Root open={isShortcutsOpen} onOpenChange={setShortcutsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-dialog !max-w-lg">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="workspace-icon-tile">
                <Keyboard className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-lg font-bold text-slate-900">
                  Keyboard Shortcuts
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Navigate PgInfo faster from anywhere.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="workspace-icon" aria-label="Close shortcuts">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Global
              </h3>
              <div className="space-y-2">
                {GLOBAL_SHORTCUTS.map((s) => (
                  <div
                    key={s.desc}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 px-3.5 py-2.5"
                  >
                    <span className="text-sm text-slate-700">{s.desc}</span>
                    <div className="flex items-center gap-1">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                List Screens
              </h3>
              <div className="space-y-2">
                {LIST_SHORTCUTS.map((s) => (
                  <div
                    key={s.desc}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 px-3.5 py-2.5"
                  >
                    <span className="text-sm text-slate-700">{s.desc}</span>
                    <div className="flex items-center gap-1">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
