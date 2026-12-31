# Frontend Information Architecture

Proposed routes, layouts, menus and access rules. **Status: approved with the design on 2026-12-31**, using the recommended answers to R1–R3.

Built on the approved [feature scope](feature-scope.md) and [user flows](user-flows.md). Codes such as `CL-05` are features in the scope; `G3` or `M2` are journeys in the flows.

## 1. Summary

- **41 routes in release 1**, plus 1 for card payment in release 2 and 2 short redirects.
- **Two areas in one app:** the store at `/` and the dashboard at `/dashboard`.
- **Four layouts:** Store, Account, Auth and Dashboard.
- **The path shows the page; the address parameters show its filters.** Any list can be bookmarked or shared.
- Actions such as delete, mark as paid or apply a coupon are buttons and dialogs, **not routes**.

| Group | Who | Routes |
|---|---|---|
| Public store | Everyone | 3 |
| Sign-in pages | Guests only | 3 |
| Client pages | Client | 10 |
| Staff dashboard | Manager and admin | 21 |
| Admin pages | Admin | 3 |
| Not found | Everyone | 1 |

```mermaid
flowchart TD
    ROOT["/"] --> PUB["Public store"]
    ROOT --> AUTH["Guests only"]
    ROOT --> CL["Client"]
    ROOT --> DASH["/dashboard"]
    PUB --> P1["/products"] --> P2["/products/:productId"]
    AUTH --> A1["/sign-in, /sign-up, /forgot-password"]
    CL --> C1["/cart, /checkout"]
    CL --> C2["/orders"] --> C3["/orders/:orderId"]
    CL --> C4["/wishlist"]
    CL --> C5["/account"]
    DASH --> ST["Manager and admin"]
    DASH --> AD["Admin only: /dashboard/users"]
    ST --> S1["/dashboard/orders"]
    ST --> S2["/dashboard/products, categories, subcategories, brands"]
    ST --> S3["/dashboard/coupons, reviews"]
    ST --> S4["/dashboard/account"]
```

---

## 2. Routes

**Role names:** *Everyone* includes guests. *Client* is `user` in the backend. *Staff* means manager and admin.

### 2.1 Public store

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| `/` | Home | Everyone | Store | Show categories, brands, new and best-selling products | CL-01 |
| `/products` | Product list | Everyone | Store | Browse, search, filter and sort products | CL-02, SH-10 |
| `/products/:productId` | Product details | Everyone | Store | See one product and its reviews; add to cart or wishlist; write a review | CL-03, CL-10, CL-12 |

Adding to the cart or wishlist and writing a review need the client role; the page itself does not.

### 2.2 Guests only

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| `/sign-in` | Sign in | Guest | Auth | Sign in, for all roles | SH-01 |
| `/sign-up` | Sign up | Guest | Auth | Create a client account | CL-04 |
| `/forgot-password` | Recover password | Guest | Auth | Three steps on one page: email, code, new password | SH-02 |

Password recovery is one route because its steps cannot be opened separately. Reloading starts again from step 1.

### 2.3 Client

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| `/cart` | Cart | Client | Store | Change items, apply a coupon, go to checkout | CL-05 |
| `/checkout` | Checkout | Client | Store | Choose an address, review, place a cash order | CL-06, CL-11 |
| `/orders/:orderId/confirmation` | Order confirmation | Client | Store | Confirm the new order and explain what happens next | CL-07 |
| `/orders` | My orders | Client | Account | List own orders | CL-08, SH-10 |
| `/orders/:orderId` | Order details | Client | Account | Follow one order | CL-09 |
| `/wishlist` | Wishlist | Client | Account | See and manage saved products | CL-10 |
| `/account/profile` | Profile | Client | Account | Change name, email and phone | SH-05 |
| `/account/password` | Change password | Client | Account | Change own password | SH-06 |
| `/account/addresses` | My addresses | Client | Account | Add and delete addresses | CL-11 |
| `/account/reviews` | My reviews | Client | Account | See, edit and delete own reviews | CL-12 |

**Release 2, blocked by B5**

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| `/checkout/payment-result` | Payment result | Client | Store | Wait for the paid order to appear, then open its confirmation | CL-13 |

### 2.4 Staff dashboard

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| `/dashboard` | Dashboard home | Staff | Dashboard | Show orders that need action, and shortcuts | MG-01 |
| `/dashboard/orders` | Orders | Staff | Dashboard | Find orders by delivery, payment or date | MG-07, SH-10 |
| `/dashboard/orders/:orderId` | Order details | Staff | Dashboard | View an order; mark it as delivered or paid | MG-08 |
| `/dashboard/products` | Products | Staff | Dashboard | List and search products | MG-02, AD-01, SH-10 |
| `/dashboard/products/new` | New product | Staff | Dashboard | Create a product | MG-02 |
| `/dashboard/products/:productId/edit` | Edit product | Staff | Dashboard | Change details, price, stock and images | MG-02 |
| `/dashboard/categories` | Categories | Staff | Dashboard | List and search categories | MG-03, AD-01, SH-10 |
| `/dashboard/categories/new` | New category | Staff | Dashboard | Create a category | MG-03 |
| `/dashboard/categories/:categoryId/edit` | Edit category | Staff | Dashboard | Change the name or image | MG-03 |
| `/dashboard/subcategories` | Subcategories | Staff | Dashboard | List subcategories, by category | MG-04, AD-01, SH-10 |
| `/dashboard/subcategories/new` | New subcategory | Staff | Dashboard | Create a subcategory | MG-04 |
| `/dashboard/subcategories/:subcategoryId/edit` | Edit subcategory | Staff | Dashboard | Change the name or category | MG-04 |
| `/dashboard/brands` | Brands | Staff | Dashboard | List and search brands | MG-05, AD-01, SH-10 |
| `/dashboard/brands/new` | New brand | Staff | Dashboard | Create a brand | MG-05 |
| `/dashboard/brands/:brandId/edit` | Edit brand | Staff | Dashboard | Change the name or image | MG-05 |
| `/dashboard/coupons` | Coupons | Staff | Dashboard | List and delete coupons | MG-06, SH-10 |
| `/dashboard/coupons/new` | New coupon | Staff | Dashboard | Create a coupon | MG-06 |
| `/dashboard/coupons/:couponId/edit` | Edit coupon | Staff | Dashboard | Change the percentage or expiry | MG-06 |
| `/dashboard/reviews` | Reviews | Staff | Dashboard | Find and delete reviews | MG-09, SH-10 |
| `/dashboard/account/profile` | Profile | Staff | Dashboard | Change own name, email and phone | SH-05 |
| `/dashboard/account/password` | Change password | Staff | Dashboard | Change own password | SH-06 |

On the four catalog lists, **only admins see Delete** (AD-01).

### 2.5 Admin only

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| `/dashboard/users` | Users | Admin | Dashboard | Search, filter by role, delete users | AD-02, SH-10 |
| `/dashboard/users/new` | New user | Admin | Dashboard | Create a client, manager or admin | AD-03 |
| `/dashboard/users/:userId/edit` | Edit user | Admin | Dashboard | Change details and role; see the user's orders | AD-04 |

### 2.6 System

| Route | Page name | Required role | Layout | Main purpose | Related features |
|---|---|---|---|---|---|
| Any other path | Page not found | Everyone | Store, or Dashboard for staff under `/dashboard` | Explain and link to a useful page | SH-08 |

**Pages without a route:** "No permission", "Something went wrong" and "Item not found" appear inside the current page. The address stays the same, so reloading works once the problem is fixed.

### 2.7 Redirects

| From | To | Reason |
|---|---|---|
| `/account` | `/account/profile` | No separate overview is needed |
| `/dashboard/account` | `/dashboard/account/profile` | Same |

### 2.8 Features without their own route

| Feature | Where it appears |
|---|---|
| SH-03 session, SH-07 role protection | Checked before every page; see [section 7](#7-redirects-and-unauthorized-access) |
| SH-04 sign out, SH-09 language | Header menus, in every layout (language only in Auth) |
| SH-08 error messages | Every page |
| AD-05 set a user's password | Left out: blocked by B7 |
| Order cancellation (approved, not built yet) | An action on `/dashboard/orders/:orderId`; no new route |

---

## 3. Layouts

| Layout | Access | Contains | Used by |
|---|---|---|---|
| **Store** | Public | Header with search, categories, language, cart and account menu; footer with contact details | Store pages, cart, checkout |
| **Account** | Protected: client | The Store header and footer, plus a side menu | Orders, wishlist, account pages |
| **Auth** | Guests only | Logo, language, one centred form, link back to the store | Sign in, sign up, recover password |
| **Dashboard** | Protected: staff | Side menu, top bar with page title, language and account menu | Everything under `/dashboard` |

- **Cart and checkout use the public Store layout, but the pages are protected.** Access belongs to the route, not the layout.
- **Arabic mirrors every layout:** the side menus move to the right.
- **On phones**, side menus become a menu button, and dashboard tables become cards.
- Checkout hides the search and category menu, to keep attention on the order.

---

## 4. Navigation menus

### Store header

| Item | Guest | Client | Manager, admin |
|---|---|---|---|
| Home, categories, search | ✅ | ✅ | ✅ |
| Language | ✅ | ✅ | ✅ |
| Sign in, Sign up | ✅ | | |
| Wishlist, cart with item count | Opens sign-in | ✅ | Hidden |
| My orders, account, sign out | | ✅ | |
| Dashboard, sign out | | | ✅ |

### Client account menu

My orders → Wishlist → Addresses → Reviews → Profile → Password → Sign out

### Dashboard side menu

| Section | Item | Manager | Admin |
|---|---|---|---|
| | Home | ✅ | ✅ |
| Sales | Orders | ✅ | ✅ |
| Sales | Coupons | ✅ | ✅ |
| Catalog | Products | ✅ | ✅ |
| Catalog | Categories | ✅ | ✅ |
| Catalog | Subcategories | ✅ | ✅ |
| Catalog | Brands | ✅ | ✅ |
| Community | Reviews | ✅ | ✅ |
| People | Users | Hidden | ✅ |

**Dashboard account menu, both roles:** Profile, Password, View store, Sign out.

**Breadcrumbs** appear on dashboard pages below the first level (*Products › Edit*) and on product details (*Category › Product*).

---

## 5. Shared pages and components

### Shared pages

| Page | Shared by | Difference |
|---|---|---|
| Profile, Change password | Client and staff | Only the layout and path |
| Sign in, Recover password | All roles | The destination afterwards |
| New and Edit | Each catalog item, coupon and user | One form; Edit starts filled in |
| Not found, no permission, error | Everyone | The link offered |

Order details are **two separate pages**: clients and staff use different requests and have different actions. They share the components below.

### Shared components

| Group | Component | Used in |
|---|---|---|
| **Products** | Product card, with sale price, stock and wishlist heart | Home, list, wishlist |
| | Price, in EGP, with the old price crossed out | Everywhere a price appears |
| | Rating stars, or "No reviews yet" | Product card, details, reviews |
| | Quantity picker, limited by stock | Cart |
| **Orders** | Order status label, from the [order states](user-flows.md#31-states) | All order pages |
| | Order lines, with a fallback for deleted products | Checkout, confirmation, order pages |
| | Price summary with discount | Cart, checkout, order pages |
| **Forms** | Field with label, hint and error | Every form |
| | Password field, which refuses `$` | Sign up, passwords, new user |
| | Phone field, Egypt and Saudi Arabia | Profile, addresses, checkout, users |
| | Address form | Checkout, addresses |
| | Image upload with preview | Catalog and user forms |
| | Unsaved changes warning | Dashboard forms |
| **Lists** | Data table with search, filters and pages | Every dashboard list |
| | Pagination and sort | Product list, orders, dashboard lists |
| **Feedback** | Confirmation dialog | Deleting, clearing the cart, delivered and paid |
| | Short notice, such as "Added to cart" | Everywhere |
| | Loading, empty and error states | Every page that loads data |
| **Structure** | Language switch, account menu, breadcrumbs | Layouts |
| | Access check | Every protected route |

---

## 6. Dynamic routes

### Path parameters

| Parameter | Routes | Loaded with | If it does not exist |
|---|---|---|---|
| `:productId` | `/products/:productId`, `/dashboard/products/:productId/edit` | `GET /products/:id` | 404 |
| `:orderId` (client) | `/orders/:orderId`, `/orders/:orderId/confirmation` | `GET /orders/:id` | 404, also for someone else's order |
| `:orderId` (staff) | `/dashboard/orders/:orderId` | `GET /orders?_id=<id>` | **200 with an empty list** |
| `:categoryId` | `/dashboard/categories/:categoryId/edit` | `GET /categories/:id` | 404 |
| `:subcategoryId` | `/dashboard/subcategories/:subcategoryId/edit` | `GET /subcategories/:id` | 404 |
| `:brandId` | `/dashboard/brands/:brandId/edit` | `GET /brands/:id` | 404 |
| `:couponId` | `/dashboard/coupons/:couponId/edit` | `GET /coupons/:id` | 404 |
| `:userId` | `/dashboard/users/:userId/edit` | `GET /users/:id` | 404 |

Every case shows "Item not found" with a link to its list. A malformed id returns 400 and is treated the same way.

### Address parameters

| Page | Parameters | Example |
|---|---|---|
| Product list | `keyword`, `category`, `subcategory`, `brand`, `minPrice`, `maxPrice`, `minRating`, `inStock`, `onSale`, `sort`, `page` | `/products?category=<id>&sort=price&page=2` |
| My orders | `status`, `page` | `/orders?status=delivered` |
| Dashboard orders | `status`, `payment`, `from`, `to`, `page` | `/dashboard/orders?status=to-deliver` |
| Other dashboard lists | `page`, plus `keyword`, `category`, `product` or `role` where they apply | `/dashboard/users?role=manager` |
| Sign in, Sign up | `returnTo` | `/sign-in?returnTo=/checkout` |

- Names are for people; the frontend translates them for the API (`status=to-deliver` becomes `isDelivered=false`).
- Changing a filter returns to page 1. The Back button restores the previous filters.
- **Never put personal data in the address:** no email, reset code or token.

---

## 7. Redirects and unauthorized access

### Before a page opens

```mermaid
flowchart TD
    A[Open a route] --> B{Saved session?}
    B -->|yes| C[Load the profile and role]
    C -->|401| D[Delete the session]
    D --> E
    B -->|no| E{Protected page?}
    E -->|no| OK[Show the page]
    E -->|yes| F[Sign-in, remembering this address]
    C -->|loaded| G{What kind of page?}
    G -->|public| OK
    G -->|guests only| H[Own area: home or dashboard]
    G -->|protected| I{Role allowed?}
    I -->|yes| OK
    I -->|no| J[No permission, address unchanged]
```

While the profile loads, show a loading screen, never a glimpse of the protected page. If it fails because of the connection, offer a retry and **keep the session**.

### Who sees what

| Page type | Guest | Client | Manager | Admin |
|---|---|---|---|---|
| Public store | Page | Page | Page, without buying actions | Page, without buying actions |
| Guests only | Page | → `/` | → `/dashboard` | → `/dashboard` |
| Cart, checkout, orders, wishlist, addresses, own reviews | → sign-in | Page | No permission | No permission |
| `/account/profile`, `/account/password` | → sign-in | Page | → same page in the dashboard | → same page in the dashboard |
| `/dashboard/account/…` | → sign-in | → same page in `/account` | Page | Page |
| Other staff pages | → sign-in | No permission | Page | Page |
| `/dashboard/users…` | → sign-in | No permission | No permission | Page |

"No permission" links to the user's own area: the store for clients, the dashboard for staff.

### After an action

| Event | Destination |
|---|---|
| Client signs in or signs up | `returnTo` if they may open it, otherwise `/` |
| Staff sign in | `returnTo` if it is a dashboard page they may open, otherwise `/dashboard` |
| Password recovered | `/` or `/dashboard`, by role |
| Sign out | `/`, with all stored data deleted |
| Session expires (401) | `/sign-in` with `returnTo` and "Please sign in again" |
| Order placed | `/orders/:orderId/confirmation`, **replacing** checkout in the history, so Back does not return to it |
| Checkout opened with an empty cart | `/cart` |
| Item created, saved or deleted | Its list, with a short notice |
| Role changed while signed in (403) | Load the role again, then apply the table above |

### Security rules

- **`returnTo` accepts only paths inside this app.** Anything else is ignored, so a link cannot send a user to a false website after signing in.
- **Hidden menus and blocked routes are only for convenience.** The backend checks the role on every request.
- Dashboard, account, cart and checkout pages should be hidden from search engines.

---

## 8. Decisions needed

| ID | Question | Recommendation |
|---|---|---|
| R1 | Should the language be part of the path, such as `/ar/products`? | No for release 1: remember the choice instead. Product data exists in one language only, so separate Arabic pages would add little in search engines. **Adding it later changes every link**, so decide now |
| R2 | Should product links use names, such as `/products/red-shirt`? | No: use ids. The API opens a product by id, and names can change or repeat |
| R3 | Should catalog items open in a dialog instead of their own page? | Pages. They work better on phones, can be linked, and survive a reload |

**Difference from the user flows:** the flows named `/account` as one page. It is split here into profile, password, addresses and reviews, so each can be linked. All other proposed paths are unchanged.
