import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { routes } from "./access";

// "(store)/cart/page.jsx" => "/cart"
const addressOf = (file) =>
  "/" +
  file
    .replaceAll("\\", "/")
    .split("/")
    .slice(0, -1)
    .filter((part) => !part.startsWith("("))
    .join("/");

const pages = globSync("**/page.{js,jsx}", { cwd: "src/app" })
  .map((file) => [addressOf(file), file])
  // Exists only during development
  .filter(([address]) => address !== "/dev/components");

it("finds the pages", () => expect(pages.length).toBeGreaterThan(3));

it.each(pages)("%s is in src/lib/access.js", (address) => {
  expect(Object.keys(routes)).toContain(address);
});

it.each(pages.filter(([address]) => routes[address] !== "everyone"))(
  "%s checks who opens it",
  (address, file) => {
    const code = readFileSync(`src/app/${file}`, "utf8");
    expect(code).toContain(`await requireAccess("${address}")`);
  },
);
