"use client";

import { useId } from "react";
import { Select as Radix } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { FieldFrame, borderLook, describe } from "./field";

// @desc Our dropdown list: white, grey and near-black only. Never use <select>
//       options: [{ value, label }]. A value cannot be empty text
//       label: shown above. Without it, give an aria-label
export function Select({ label, help, error, ...props }) {
  const id = useId();
  if (!label) return <List id={id} error={error} {...props} />;

  return (
    <FieldFrame {...{ id, label, help, error }}>
      <List {...describe(id, help, error)} error={error} {...props} />
    </FieldFrame>
  );
}

function List({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  error,
  className,
  ...triggerProps
}) {
  return (
    <Radix.Root value={value} onValueChange={onChange} disabled={disabled}>
      <Radix.Trigger
        className={
          className ||
          `flex h-control w-full items-center justify-between gap-2.5 rounded-control border bg-white px-3 text-control disabled:cursor-not-allowed disabled:bg-page disabled:text-quiet data-[state=open]:border-ink [&_svg]:data-[state=open]:rotate-180 ${borderLook(error)}`
        }
        {...triggerProps}
      >
        <span className="truncate">
          <Radix.Value placeholder={placeholder} />
        </span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-[18px] shrink-0 transition-transform"
        />
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-h-[min(360px,var(--radix-select-content-available-height))] min-w-(--radix-select-trigger-width) overflow-hidden rounded-card border border-line bg-white shadow-menu"
        >
          <Radix.Viewport className="p-1.5">
            {options.map((option) => (
              <Radix.Item
                key={option.value}
                value={option.value}
                className="flex min-h-10 cursor-pointer items-center justify-between gap-4 rounded-control px-3 outline-none data-highlighted:bg-page data-[state=checked]:font-semibold pointer-coarse:min-h-control"
              >
                <Radix.ItemText>{option.label}</Radix.ItemText>
                <Radix.ItemIndicator>
                  <Check aria-hidden="true" className="size-[18px]" />
                </Radix.ItemIndicator>
              </Radix.Item>
            ))}
          </Radix.Viewport>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
