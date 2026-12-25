// Pure keyboard shortcut helpers and definitions (#120). Kept free of React
// so input-focus suppression and chord resolution can be unit-tested directly.

export type ChordDestination = "/" | "/#grants" | "/sponsor";

/// Second key of a `G` chord mapped to the route it navigates to.
export const CHORD_DESTINATIONS: Readonly<Record<string, ChordDestination>> = {
  d: "/",
  l: "/#grants",
  n: "/sponsor",
};

export interface KeyboardShortcutDefinition {
  id: string;
  keys: readonly string[];
  label: string;
  description: string;
}

export const KEYBOARD_SHORTCUTS: readonly KeyboardShortcutDefinition[] = [
  {
    id: "dashboard",
    keys: ["G", "D"],
    label: "Go to dashboard",
    description: "Open the dashboard overview.",
  },
  {
    id: "grants",
    keys: ["G", "L"],
    label: "Go to grants list",
    description: "Jump to the grants section on the dashboard.",
  },
  {
    id: "create-grant",
    keys: ["G", "N"],
    label: "Create a grant",
    description: "Open the grant funding form.",
  },
  {
    id: "command-palette",
    keys: ["⌘/Ctrl", "K"],
    label: "Open command palette",
    description: "Search grants, institutions, pages, and actions.",
  },
  {
    id: "help",
    keys: ["?"],
    label: "Show keyboard shortcuts",
    description: "Open this shortcut help overlay.",
  },
  {
    id: "close",
    keys: ["Esc"],
    label: "Close overlays",
    description: "Close the command palette or this overlay.",
  },
];

/// Resolve the second key of a `G` chord to a destination, or null when the
/// chord is not recognised.
export function chordDestination(key: string): ChordDestination | null {
  return CHORD_DESTINATIONS[key.trim().toLowerCase()] ?? null;
}

/// True when keyboard input belongs to an editable control and single-key /
/// chord shortcuts must not fire.
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const element = target as Partial<HTMLElement> & {
    getAttribute?: (name: string) => string | null;
    closest?: (selector: string) => Element | null;
  };
  const tagName = element.tagName?.toLowerCase();
  if (tagName === "input" || tagName === "textarea" || tagName === "select") {
    return true;
  }
  if (element.isContentEditable === true) return true;
  if (
    typeof element.closest === "function" &&
    element.closest(
      "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='textbox'], [role='searchbox'], [role='combobox']",
    )
  ) {
    return true;
  }

  if (typeof element.getAttribute === "function") {
    const contentEditable = element.getAttribute("contenteditable");
    if (
      contentEditable !== null &&
      contentEditable !== undefined &&
      contentEditable.toLowerCase() !== "false"
    ) {
      return true;
    }
    const role = element.getAttribute("role");
    if (role === "textbox" || role === "searchbox" || role === "combobox") {
      return true;
    }
  }
  return false;
}
