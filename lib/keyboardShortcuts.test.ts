import { describe, expect, it } from "vitest";
import {
  CHORD_DESTINATIONS,
  KEYBOARD_SHORTCUTS,
  chordDestination,
  isEditableTarget,
} from "./keyboardShortcuts";

describe("keyboard shortcut helpers (#120)", () => {
  it("maps G chords to the expected routes", () => {
    expect(CHORD_DESTINATIONS).toEqual({
      d: "/",
      l: "/#grants",
      n: "/sponsor",
    });
    expect(chordDestination("d")).toBe("/");
    expect(chordDestination("D")).toBe("/");
    expect(chordDestination("l")).toBe("/#grants");
    expect(chordDestination("n")).toBe("/sponsor");
    expect(chordDestination("x")).toBeNull();
  });

  it("lists every supported shortcut for the help overlay", () => {
    const labels = KEYBOARD_SHORTCUTS.map((shortcut) => shortcut.label);
    expect(labels).toEqual(
      expect.arrayContaining([
        "Go to dashboard",
        "Go to grants list",
        "Create a grant",
        "Open command palette",
        "Show keyboard shortcuts",
        "Close overlays",
      ]),
    );
  });

  it("detects editable controls so shortcuts can be suppressed", () => {
    const element = (tagName: string, attrs: Record<string, string> = {}) =>
      ({
        tagName,
        getAttribute: (name: string) => attrs[name] ?? null,
      }) as unknown as EventTarget;

    expect(isEditableTarget(element("INPUT"))).toBe(true);
    expect(isEditableTarget(element("TEXTAREA"))).toBe(true);
    expect(isEditableTarget(element("SELECT"))).toBe(true);
    expect(isEditableTarget(element("DIV", { contenteditable: "true" }))).toBe(true);
    expect(isEditableTarget(element("DIV", { contenteditable: "" }))).toBe(true);
    expect(isEditableTarget(element("DIV", { role: "textbox" }))).toBe(true);
    expect(
      isEditableTarget({
        tagName: "DIV",
        isContentEditable: true,
      } as unknown as EventTarget),
    ).toBe(true);

    expect(isEditableTarget(element("DIV"))).toBe(false);
    expect(isEditableTarget(element("DIV", { contenteditable: "false" }))).toBe(false);
    expect(isEditableTarget(element("BUTTON"))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
