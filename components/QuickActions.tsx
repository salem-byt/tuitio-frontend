"use client";

// Floating toolbar with shortcuts for the connected wallet's role (#119).
// Rendered by the root layout so it is reachable from every page. Below the
// `sm` breakpoint it collapses behind a single toggle button.

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { quickActionsFor, type Role } from "@/lib/quickActions";
import { useWallet } from "./WalletProvider";
import { useWalletRoles } from "./useWalletRoles";

const LIST_ID = "quick-actions-list";

export function QuickActions() {
  const { address } = useWallet();
  const roles = useWalletRoles();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  // Decide which roles the shortcuts cover:
  //  - detection finished with roles → use them;
  //  - detection finished with none, or there is no wallet at all → treat the
  //    visitor as a prospective sponsor (funding needs no registration);
  //  - a wallet is connected but detection is still pending (roles === null) →
  //    offer only the permissionless actions until we know more.
  let roleList: Role[];
  if (roles) {
    roleList = roles.size > 0 ? [...roles] : ["sponsor"];
  } else {
    roleList = address ? [] : ["sponsor"];
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  }

  return (
    <nav
      aria-label="Quick actions"
      onKeyDown={onKeyDown}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2"
    >
      <ul
        id={LIST_ID}
        className={`${open ? "flex" : "hidden"} flex-col gap-1 rounded-lg border border-neutral-700 bg-neutral-900 p-1.5 shadow-lg sm:flex sm:flex-row`}
      >
        {quickActionsFor(roleList).map((action) => (
          <li key={action.id}>
            <Link
              href={action.href}
              onClick={() => setOpen(false)}
              aria-current={pathname === action.href ? "page" : undefined}
              className="block rounded-md px-3 py-2 text-xs font-medium text-neutral-200 transition hover:bg-neutral-800 aria-[current=page]:bg-neutral-800 aria-[current=page]:text-white"
            >
              {action.label}
            </Link>
          </li>
        ))}
      </ul>
      <button
        ref={toggle}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={LIST_ID}
        className="rounded-full bg-white px-4 py-2.5 text-xs font-medium text-black shadow-lg transition hover:bg-neutral-200 sm:hidden"
      >
        {open ? "Close" : "Quick actions"}
      </button>
    </nav>
  );
}
