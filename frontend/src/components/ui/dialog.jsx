"use client";

import { AlertDialog, Dialog as Radix } from "radix-ui";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { Button } from "./button";

const shade = "fixed inset-0 z-50 bg-ink/55";
const box =
  "fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(430px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card bg-white p-6 shadow-menu";

// @desc A window over the page, such as a review form
export function Dialog({ open, onOpenChange, title, children }) {
  const t = useTranslations("common");
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className={shade} />
        <Radix.Content className={box} aria-describedby={undefined}>
          <div className="mb-3 flex items-start justify-between gap-4">
            <Radix.Title className="text-panel">{title}</Radix.Title>
            <Radix.Close
              aria-label={t("close")}
              className="-me-2 -mt-2 grid size-control shrink-0 place-items-center rounded-control hover:bg-page"
            >
              <X aria-hidden="true" className="size-5" />
            </Radix.Close>
          </div>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

// @desc Ask before something that cannot be undone. Say what happens in
//       "text", and name the action in "action": "Delete", not "OK"
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  text,
  action,
  look = "delete",
  pending,
  onConfirm,
}) {
  const t = useTranslations("common");
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={shade} />
        <AlertDialog.Content className={box}>
          <AlertDialog.Title className="mb-2 text-panel">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description>{text}</AlertDialog.Description>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <AlertDialog.Cancel asChild>
              <Button look="second">{t("cancel")}</Button>
            </AlertDialog.Cancel>
            <Button look={look} pending={pending} onClick={onConfirm}>
              {action}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
