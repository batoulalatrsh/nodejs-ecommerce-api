import { isStaff } from "@/lib/access";
import { api } from "@/lib/api";
import { getCategories, getSubcategories } from "@/lib/categories";
import { optional } from "@/lib/errors";
import { getUser } from "@/lib/session";
import { BottomBar } from "./bottom-bar";
import { CategoryBar, CategoryMenuProvider } from "./category-menu";
import { StoreFooter } from "./store-footer";
import { StoreHeader } from "./store-header";

// @desc Header, categories and footer around every store page
export async function StoreFrame({ children }) {
  const user = await getUser();
  const staff = isStaff(user?.role);
  // The page still opens when one of these is missing
  const [categories, subcategories, cartCount] = await Promise.all([
    optional(getCategories(), []),
    optional(getSubcategories(), []),
    user && !staff ? optional(countCart(), 0) : 0,
  ]);

  return (
    <CategoryMenuProvider>
      <div className="flex min-h-dvh flex-col">
        <StoreHeader
          user={user}
          categories={categories}
          cartCount={cartCount}
        />
        <CategoryBar categories={categories} subcategories={subcategories} />
        <main id="content" className="flex-1">
          {children}
        </main>
        <StoreFooter staff={staff} />
        {!staff && (
          <>
            <div className="h-15 bg-ink md:hidden" />
            <BottomBar signedIn={Boolean(user)} />
          </>
        )}
      </div>
    </CategoryMenuProvider>
  );
}

// @desc Pieces, not lines. A client without a cart gets a 404
async function countCart() {
  const { data } = await api("/cart", { signedIn: true });
  return data.cartItems.reduce((sum, item) => sum + item.quantity, 0);
}
