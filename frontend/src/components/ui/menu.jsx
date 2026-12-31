"use client";

import Link from "next/link";
import { DropdownMenu } from "radix-ui";

const row =
  "flex min-h-10 cursor-pointer items-center rounded-control px-3 outline-none data-highlighted:bg-page pointer-coarse:min-h-control";

// @desc A small menu under a button, such as the account menu
export function Menu({ trigger, children }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 min-w-50 rounded-card border border-line bg-white p-1.5 shadow-menu"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function MenuLink({ href, children }) {
  return (
    <DropdownMenu.Item asChild className={row}>
      <Link href={href}>{children}</Link>
    </DropdownMenu.Item>
  );
}

export function MenuAction({ onSelect, children }) {
  return (
    <DropdownMenu.Item className={row} onSelect={onSelect}>
      {children}
    </DropdownMenu.Item>
  );
}
