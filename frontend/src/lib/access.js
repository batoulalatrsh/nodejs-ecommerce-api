// @desc Who may open each page: docs/information-architecture.md, sections 2 and 7.
//       The backend checks the role again on every request

export const routes = {
  // Public store
  "/": "everyone",
  "/products": "everyone",
  "/products/[productId]": "everyone",

  // Sign-in pages
  "/sign-in": "guest",
  "/sign-up": "guest",
  "/forgot-password": "guest",

  // Client
  "/cart": "client",
  "/checkout": "client",
  "/orders": "client",
  "/orders/[orderId]": "client",
  "/orders/[orderId]/confirmation": "client",
  "/wishlist": "client",
  "/account/profile": "client",
  "/account/password": "client",
  "/account/addresses": "client",
  "/account/reviews": "client",

  // Staff: manager and admin
  "/dashboard": "staff",
  "/dashboard/orders": "staff",
  "/dashboard/orders/[orderId]": "staff",
  "/dashboard/products": "staff",
  "/dashboard/products/new": "staff",
  "/dashboard/products/[productId]/edit": "staff",
  "/dashboard/categories": "staff",
  "/dashboard/categories/new": "staff",
  "/dashboard/categories/[categoryId]/edit": "staff",
  "/dashboard/subcategories": "staff",
  "/dashboard/subcategories/new": "staff",
  "/dashboard/subcategories/[subcategoryId]/edit": "staff",
  "/dashboard/brands": "staff",
  "/dashboard/brands/new": "staff",
  "/dashboard/brands/[brandId]/edit": "staff",
  "/dashboard/coupons": "staff",
  "/dashboard/coupons/new": "staff",
  "/dashboard/coupons/[couponId]/edit": "staff",
  "/dashboard/reviews": "staff",
  "/dashboard/account/profile": "staff",
  "/dashboard/account/password": "staff",

  // Admin only
  "/dashboard/users": "admin",
  "/dashboard/users/new": "admin",
  "/dashboard/users/[userId]/edit": "admin",
};

// The same page exists in both areas
const twins = {
  "/account/profile": "/dashboard/account/profile",
  "/account/password": "/dashboard/account/password",
  "/dashboard/account/profile": "/account/profile",
  "/dashboard/account/password": "/account/password",
};

export const isStaff = (role) => role === "manager" || role === "admin";
export const homeOf = (role) => (isStaff(role) ? "/dashboard" : "/");

// @desc "/orders/65f1" => "/orders/[orderId]", or null for an unknown address
export function findRoute(pathname) {
  if (Object.hasOwn(routes, pathname)) return pathname;

  const parts = pathname.split("/");
  const matches = (route) => {
    const names = route.split("/");
    return (
      names.length === parts.length &&
      names.every(
        (name, i) => name === parts[i] || (name[0] === "[" && parts[i]),
      )
    );
  };
  return Object.keys(routes).find(matches) || null;
}

export function needsSignIn(pathname) {
  const route = findRoute(pathname);
  return Boolean(route) && !["everyone", "guest"].includes(routes[route]);
}

// @desc What happens when this role opens this page. No role means a guest.
//       Returns "show", "signIn", "noPermission" or { goTo: address }
export function decide(route, role) {
  const audience = routes[route];
  if (!audience) throw new Error(`Add ${route} to src/lib/access.js`);

  if (audience === "everyone") return "show";
  if (audience === "guest") return role ? { goTo: homeOf(role) } : "show";
  if (!role) return "signIn";

  const allowed = {
    client: role === "user",
    staff: isStaff(role),
    admin: role === "admin",
  };
  if (allowed[audience]) return "show";
  return twins[route] ? { goTo: twins[route] } : "noPermission";
}

// @desc Accept only an address of a page in olea, so a link
//       cannot send a user to another website after signing in
export function safeReturnTo(value) {
  if (typeof value !== "string" || !value.startsWith("/")) return null;

  let url;
  try {
    url = new URL(value, "http://olea");
  } catch {
    return null;
  }
  if (url.origin !== "http://olea" || !findRoute(url.pathname)) return null;
  return url.pathname + url.search;
}

// @desc Where to go after signing in
export function afterSignIn(role, returnTo) {
  const address = safeReturnTo(returnTo);
  if (!address) return homeOf(role);

  const route = findRoute(address.split("?")[0]);
  if (isStaff(role) && !route.startsWith("/dashboard")) return homeOf(role);
  return decide(route, role) === "show" ? address : homeOf(role);
}
