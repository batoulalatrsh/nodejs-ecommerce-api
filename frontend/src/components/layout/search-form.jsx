"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Select } from "@/components/ui/select";

export function SearchForm({ categories }) {
  const t = useTranslations("nav");
  const router = useRouter();
  const params = useSearchParams();
  const [category, setCategory] = useState("all");

  const search = (event) => {
    event.preventDefault();
    const keyword = new FormData(event.target).get("keyword").trim();
    const query = new URLSearchParams();
    if (keyword) query.set("keyword", keyword);
    if (category !== "all") query.set("category", category);
    router.push(query.size ? `/products?${query}` : "/products");
  };

  return (
    <form
      role="search"
      onSubmit={search}
      className="order-3 flex h-[46px] w-full rounded-control bg-white md:order-none md:h-12 md:w-auto md:flex-1"
    >
      {categories.length > 0 && (
        <Select
          aria-label={t("searchIn")}
          value={category}
          onChange={setCategory}
          options={[
            { value: "all", label: t("all") },
            ...categories.map((c) => ({ value: c._id, label: c.name })),
          ]}
          className="hidden w-[156px] shrink-0 items-center justify-between gap-2 rounded-s-control border-e border-line bg-page px-3 font-medium md:flex"
        />
      )}
      <input
        // A new key fills in the words of a new search
        key={params.get("keyword")}
        type="search"
        name="keyword"
        defaultValue={params.get("keyword") || ""}
        placeholder={t("searchProducts")}
        aria-label={t("searchProducts")}
        autoComplete="off"
        className="min-w-0 flex-1 rounded-s-control px-4 text-control placeholder:text-quiet focus-visible:-outline-offset-3 md:rounded-none"
      />
      <button
        aria-label={t("search")}
        className="grid w-[58px] shrink-0 place-items-center rounded-e-control bg-ink text-white hover:bg-ink-hover"
      >
        <Search aria-hidden="true" className="size-[22px]" />
      </button>
    </form>
  );
}
