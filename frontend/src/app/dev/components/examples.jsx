"use client";

// Text on this page is for developers, so it is not translated

import { useState } from "react";
import { useLocale } from "next-intl";
import { Package } from "lucide-react";
import { AccountFrame } from "@/components/layout/account-frame";
import { CartLink } from "@/components/layout/cart-link";
import { LanguageButton } from "@/components/layout/language-button";
import { NoPermission } from "@/components/layout/special-pages";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { PasswordField, TextField } from "@/components/ui/field";
import { FormError } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/ui/logo";
import { useNotice } from "@/components/ui/notice";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { State } from "@/components/ui/state";
import { formatDate, formatPrice } from "@/lib/format";

const sorts = [
  "Newest",
  "Best selling",
  "Full price, low to high",
  "Full price, high to low",
  "Top rated",
].map((label, i) => ({ value: String(i), label }));

const manyOptions = Array.from({ length: 30 }, (_, i) => ({
  value: String(i),
  label: `Brand ${i + 1}`,
}));

function Panel({ title, children }) {
  return (
    <section className="mb-4 panel p-5">
      <h2 className="mb-3 text-panel">{title}</h2>
      {children}
    </section>
  );
}

export function Examples() {
  const language = useLocale();
  const notice = useNotice();
  const [sort, setSort] = useState("0");
  const [brand, setBrand] = useState();
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  return (
    <main id="content" className="wrap py-5">
      <div className="mb-3 flex items-center justify-between">
        <h1>Components and states</h1>
        <LanguageButton className="text-link" />
      </div>

      <Panel title="Buttons">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["buy", "Add to cart"],
            ["main", "Save changes"],
            ["second", "Cancel"],
            ["delete", "Delete"],
          ].map(([look, text]) => (
            <div key={look} className="grid gap-3">
              <Button look={look}>{text}</Button>
              <Button look={look} pending>
                {text}
              </Button>
              <Button look={look} disabled>
                {text}
              </Button>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-x-4 md:grid-cols-2">
        <Panel title="Fields">
          <FormError>Wrong email or password</FormError>
          <TextField label="Normal" help="Short help goes here" optional />
          <TextField
            ltr
            label="With an error"
            defaultValue="sara@"
            error="Enter a valid email, such as name@example.com"
          />
          <PasswordField label="Password" defaultValue="secret" />
          <TextField ltr label="Disabled" defaultValue="SAVE10" disabled />
        </Panel>

        <Panel title="Dropdown lists">
          <Select
            label="Sort by"
            options={sorts}
            value={sort}
            onChange={setSort}
          />
          <Select
            label="Brand"
            placeholder="Choose a brand"
            options={manyOptions}
            value={brand}
            onChange={setBrand}
          />
          <Select
            label="With an error"
            placeholder="Choose a category"
            options={sorts}
            error="This field is required"
          />
          <Select label="Disabled" options={sorts} value="1" disabled />
        </Panel>

        <Panel title="Labels, price and date">
          <div className="flex flex-wrap gap-2">
            <Label look="blue">Preparing, pay on delivery</Label>
            <Label look="brown">Payment to collect</Label>
            <Label look="green">Complete</Label>
            <Label look="grey">Client</Label>
            <Label look="dark">Admin</Label>
          </div>
          <p className="mt-3">
            {formatPrice(1250.5, language)},{" "}
            {formatDate("2026-12-31", language)}
          </p>
        </Panel>

        <Panel title="Notices and windows">
          <div className="flex flex-wrap gap-2">
            <Button
              look="second"
              onClick={() =>
                notice("Added to cart", {
                  link: { href: "/cart", label: "View cart" },
                })
              }
            >
              Notice
            </Button>
            <Button
              look="second"
              onClick={() => notice("Only 3 available", { bad: true })}
            >
              Problem
            </Button>
            <Button look="second" onClick={() => setOpen("dialog")}>
              Window
            </Button>
            <Button look="second" onClick={() => setOpen("confirm")}>
              Confirmation
            </Button>
          </div>
          <Dialog
            open={open === "dialog"}
            onOpenChange={close}
            title="Write a review"
          >
            <TextField label="Your review" />
            <Button className="w-full" onClick={close}>
              Send review
            </Button>
          </Dialog>
          <ConfirmDialog
            open={open === "confirm"}
            onOpenChange={close}
            title="Delete this product?"
            text="It disappears from the store at once. This cannot be undone."
            action="Delete"
            onConfirm={close}
          />
        </Panel>
      </div>

      <Panel title="Cart number">
        <div className="-m-2 flex gap-10 rounded-control bg-yellow p-5">
          {[0, 2, 13, 120].map((count) => (
            <CartLink key={count} count={count} />
          ))}
        </div>
      </Panel>

      <Panel title="Loading">
        <div className="grid grid-cols-3 gap-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </Panel>

      <Panel title="Empty">
        <State
          icon={Package}
          title="No orders yet"
          text="Your orders appear here after you buy something."
        >
          <Button>Go shopping</Button>
        </State>
      </Panel>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <NoPermission />
        <NoPermission staff />
      </div>

      <Panel title="Logo">
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["white", "border border-line bg-white"],
            ["yellow", "bg-yellow"],
            ["dark", "bg-ink"],
          ].map(([on, look]) => (
            <div
              key={on}
              className={`grid place-items-center rounded-card p-7 ${look}`}
            >
              <Logo on={on} className="h-12" />
            </div>
          ))}
        </div>
      </Panel>

      <h2 className="text-panel">Client account menu</h2>
      <div className="-mx-3 md:-mx-7">
        <AccountFrame path="/account/addresses">
          <div className="panel p-5">The page goes here</div>
        </AccountFrame>
      </div>
    </main>
  );
}
