"use client";

import { Direction } from "radix-ui";
import { NoticeProvider } from "@/components/ui/notice";

// @desc What every page needs: the direction for menus, and short notices
export function Providers({ direction, children }) {
  return (
    <Direction.Provider dir={direction}>
      <NoticeProvider>{children}</NoticeProvider>
    </Direction.Provider>
  );
}
