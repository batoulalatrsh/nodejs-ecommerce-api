import { describe, expect, it } from "vitest";
import {
  afterSignIn,
  decide,
  findRoute,
  needsSignIn,
  routes,
  safeReturnTo,
} from "./access";

const all = Object.keys(routes);
const of = (audience) => all.filter((route) => routes[route] === audience);

describe("who may open each of the 41 pages", () => {
  // The numbers in docs/information-architecture.md, section 1
  it("has the approved number of pages for each group", () => {
    expect(all).toHaveLength(41 - 1); // Page not found has no address
    expect(of("everyone")).toHaveLength(3);
    expect(of("guest")).toHaveLength(3);
    expect(of("client")).toHaveLength(10);
    expect(of("staff")).toHaveLength(21);
    expect(of("admin")).toHaveLength(3);
  });

  it.each(of("everyone"))("%s: everyone", (route) => {
    for (const role of [undefined, "user", "manager", "admin"]) {
      expect(decide(route, role)).toBe("show");
    }
  });

  it.each(of("guest"))("%s: guests only", (route) => {
    expect(decide(route)).toBe("show");
    expect(decide(route, "user")).toEqual({ goTo: "/" });
    expect(decide(route, "manager")).toEqual({ goTo: "/dashboard" });
    expect(decide(route, "admin")).toEqual({ goTo: "/dashboard" });
  });

  it.each(of("client"))("%s: clients", (route) => {
    const twin = /^\/account\/(profile|password)$/.test(route);
    const staff = twin ? { goTo: `/dashboard${route}` } : "noPermission";
    expect(decide(route)).toBe("signIn");
    expect(decide(route, "user")).toBe("show");
    expect(decide(route, "manager")).toEqual(staff);
    expect(decide(route, "admin")).toEqual(staff);
  });

  it.each(of("staff"))("%s: managers and admins", (route) => {
    const twin = route.startsWith("/dashboard/account/");
    const client = twin
      ? { goTo: route.replace("/dashboard", "") }
      : "noPermission";
    expect(decide(route)).toBe("signIn");
    expect(decide(route, "user")).toEqual(client);
    expect(decide(route, "manager")).toBe("show");
    expect(decide(route, "admin")).toBe("show");
  });

  it.each(of("admin"))("%s: admins only", (route) => {
    expect(decide(route)).toBe("signIn");
    expect(decide(route, "user")).toBe("noPermission");
    expect(decide(route, "manager")).toBe("noPermission");
    expect(decide(route, "admin")).toBe("show");
  });

  it("an unknown role gets nothing", () => {
    for (const route of [...of("client"), ...of("staff"), ...of("admin")]) {
      expect(decide(route, "robot")).not.toBe("show");
    }
  });

  it("a page missing from the table is a mistake, not an open door", () => {
    expect(() => decide("/secret", "admin")).toThrow("/secret");
  });
});

describe("findRoute", () => {
  it.each([
    ["/", "/"],
    ["/products/65f1", "/products/[productId]"],
    ["/orders/65f1/confirmation", "/orders/[orderId]/confirmation"],
    ["/dashboard/products/new", "/dashboard/products/new"],
    ["/dashboard/products/65f1/edit", "/dashboard/products/[productId]/edit"],
    ["/products/", null],
    ["/products/65f1/more", null],
    ["/constructor", null],
    ["/nothing", null],
  ])("%s => %s", (address, route) => {
    expect(findRoute(address)).toBe(route);
  });

  it("knows which addresses need an account", () => {
    expect(needsSignIn("/orders/65f1")).toBe(true);
    expect(needsSignIn("/dashboard")).toBe(true);
    expect(needsSignIn("/products/65f1")).toBe(false);
    expect(needsSignIn("/sign-in")).toBe(false);
    expect(needsSignIn("/nothing")).toBe(false);
  });
});

describe("safeReturnTo accepts only pages of olea", () => {
  it.each(["/cart", "/products?category=65f1&page=2", "/orders/65f1"])(
    "keeps %s",
    (address) => expect(safeReturnTo(address)).toBe(address),
  );

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "/..//evil.example",
    "javascript:alert(1)",
    "evil.example",
    "/session-ended?returnTo=/cart",
    "/nothing",
    "",
    null,
    undefined,
    ["/cart"],
  ])("refuses %j", (address) => expect(safeReturnTo(address)).toBeNull());
});

describe("afterSignIn", () => {
  it.each([
    ["user", "/cart", "/cart"],
    ["user", "/products?page=2", "/products?page=2"],
    ["user", "/dashboard", "/"],
    ["user", "/sign-in", "/"],
    ["user", null, "/"],
    ["user", "//evil.example", "/"],
    ["manager", "/dashboard/orders?page=2", "/dashboard/orders?page=2"],
    ["manager", "/dashboard/users", "/dashboard"],
    ["manager", "/cart", "/dashboard"],
    ["manager", "/", "/dashboard"],
    ["admin", "/dashboard/users", "/dashboard/users"],
    ["admin", undefined, "/dashboard"],
  ])("%s, coming from %s => %s", (role, returnTo, address) => {
    expect(afterSignIn(role, returnTo)).toBe(address);
  });
});
