# olea design package

Everything needed to build the approved design. **The mockup shows how it looks; the documents say how it works.**

| File | What it is |
|---|---|
| `olea-mockup.html` | Every page, working with sample data. Open it in a browser. **Stays on this computer** (see below) |
| [globals.css](../frontend/src/app/globals.css) | Colours, text sizes, weights, corners and spacing, as used by the site |
| [logo/](logo/) | `olea-on-yellow` for the header, `olea-on-dark` for the footer and dashboard, `olea-on-white` for sign-in pages, `olea-mark` for the browser tab |
| [Design direction](../docs/design-direction.md) | The rules and the reasons |
| [API-to-UI mapping](../docs/api-ui-mapping.md) | What each component reads, sends and shows when it fails |
| [Routes](../docs/information-architecture.md) | Addresses, layouts and who may open them |
| [User flows](../docs/user-flows.md) | What happens step by step |

**When two disagree, the first wins:** [API contract](../docs/api.md) → API-to-UI mapping → routes and flows → design direction → mockup.

## Using the mockup

The bar at the top is not part of the design. It changes the **page**, the **visitor** (guest, client, manager, admin) and the **language**. "API sources" shows which request fills each part.

- **Copy the look and behaviour, not the code.** It is one large file made for viewing.
- Names, prices, reviews and photos are samples.
- Nothing is saved: reloading starts again.

**Do not upload the mockup.** Its photos are cut from other stores' screenshots, and this repository is public. Git skips the file, so it is missing on other computers. `.worktreeinclude` copies it into the worktrees that Claude Code makes.

## Which mockup page shows which route

| Route | Page in the mockup |
|---|---|
| `/` | Home |
| `/products` | Product list |
| `/products/:productId` | Product |
| `/cart` | Cart |
| `/checkout` | Checkout |
| `/orders/:orderId/confirmation` | Order confirmation |
| `/orders`, `/orders/:orderId` | My orders, Order details |
| `/wishlist` | Wishlist |
| `/account/addresses`, `/reviews`, `/profile`, `/password` | Addresses, My reviews, Profile, Change password |
| `/sign-in`, `/sign-up`, `/forgot-password` | Sign in, Sign up, Recover password |
| `/dashboard` | Dashboard home |
| `/dashboard/orders`, `/:orderId` | Orders, Order details (under Dashboard) |
| `/dashboard/products`, `/new`, `/:productId/edit` | Products, New product, Edit product |
| `/dashboard/categories`, `/subcategories`, `/brands`, `/coupons` | A list, a "New" and an "Edit" page for each |
| `/dashboard/reviews` | Reviews |
| `/dashboard/account/profile`, `/password` | Profile, Change password (under Dashboard) |
| `/dashboard/users`, `/new`, `/:userId/edit` | Users, New user, Edit user |
| Any other path | Page not found |

"Components and states" shows the product card, buttons, fields, status labels, messages and logos in every state. The built ones are at `/dev/components` while the site runs with `npm run dev`.

## Rules that are easy to miss

1. **Install Cairo in the project** (`@fontsource-variable/cairo`), never from a Google link. Without it, headlines look bold.
2. **600 is the heaviest weight.**
3. **Yellow is for the header and buying buttons only,** and never for text on white.
4. **Use our own dropdown list** everywhere: white, grey and near-black.
5. **Ask for the colour before adding to the cart** when a product has several.
6. **Every page needs** its loading, empty and error states, both languages, and phone and computer sizes.
7. **Show only what the API returns.** No delivery dates, sales charts or invented numbers.

## Asking for a page

> Build the **[name]** page. Follow the pattern in `src/features/catalog`. Take the data and errors from `docs/api-ui-mapping.md`, the look from `docs/design-direction.md` and the values in `frontend/src/app/globals.css`, and compare with the **[page]** page in `design/olea-mockup.html`. Include loading, empty and error states, Arabic and English, phone and computer.
