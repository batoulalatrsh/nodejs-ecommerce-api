"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

const looks = {
  buy: "bg-yellow hover:bg-yellow-hover",
  main: "bg-ink text-white hover:bg-ink-hover",
  second: "border-[1.5px] border-ink bg-white hover:bg-page",
  delete: "bg-red text-white hover:bg-red-hover",
};

const shape =
  "inline-flex min-h-control items-center justify-center gap-2 rounded-control px-4 py-2.5 text-center text-control font-semibold";
const off = "cursor-not-allowed border-line bg-line text-quiet";

// @desc false until the scripts of the page work, which takes longer on a slow phone
const never = () => () => {};
const useReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

// @desc look: "buy" only for adding to the cart and ordering, "main",
//             "second", or "delete" inside a confirmation
//       pending: shows progress, and cannot be pressed twice
export function Button({
  look = "main",
  pending = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  // Sending a form too early would reload the page and lose the typed text
  const early = !useReady() && type === "submit";

  return (
    <button
      type={type}
      disabled={disabled || pending || early}
      aria-busy={pending || undefined}
      className={`${shape} ${disabled ? off : looks[look]} ${className}`}
      {...props}
    >
      {pending && (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function ButtonLink({ look = "main", className = "", ...props }) {
  return <Link className={`${shape} ${looks[look]} ${className}`} {...props} />;
}
