# Frontend Feature Scope

What the frontend will contain for each role, what the backend already supports, and what is blocked. **Status: scope approved on 2026-12-31.**

Request and response details stay in [api.md](api.md). `OQ-xx` refers to [open-questions.md](open-questions.md).

## 1. Summary

- **One app, two areas:** the store at `/` for guests and clients, and the dashboard at `/dashboard` for managers and admins.
- **Release 1 can sell products for cash.** Card payment is release 2, because browsers cannot call the checkout endpoint today.
- **The four backend changes needed before release 1 are done** (B1 to B4); see [section 7](#7-backend-work).
- "Client" is the backend role `user`. A **guest** is a visitor who has not signed in.

### Decisions already made

| Topic | Decision |
|---|---|
| Payments | Cash in release 1, card in release 2 |
| Structure | One app with a store area and a dashboard area |
| Sale price | Clients pay `priceAfterDiscount` when a product has one. Done (B1) |
| Languages | English and Arabic, with right-to-left layout for Arabic |

### Status labels

| Label | Meaning |
|---|---|
| **Ready** | Works with the current API |
| **Workaround** | Works, but the frontend must handle a backend gap |
| **Blocked** | Needs backend work first |

---

## 2. Shared features

| ID | Feature | Who | Status | Endpoints and rules |
|---|---|---|---|---|
| SH-01 | Sign in | Everyone | Ready | `POST /auth/login`. The role in the response decides which area opens |
| SH-02 | Forgotten password | Everyone | Ready | 3 steps, see below |
| SH-03 | Session handling | Signed in | Workaround | `GET /users/getMe` restores the session. Tokens cannot be refreshed: on any 401, go to sign-in, then return to the previous page |
| SH-04 | Sign out | Signed in | Workaround | No endpoint: the frontend deletes the token, which stays valid until it expires |
| SH-05 | Profile | Signed in | Ready | `PUT /users/updateMe`: name, email, phone (Egyptian or Saudi) |
| SH-06 | Change password | Signed in | Ready | `PUT /users/changeMyPassword`. Replace the stored token with the new one; other devices are signed out |
| SH-07 | Role protection | Everyone | Ready | Hide pages and buttons the role cannot use, and handle 403 |
| SH-08 | Error messages | Everyone | Workaround | The API has four error formats. Messages are English only, so the frontend maps them to both languages |
| SH-09 | Language and direction | Everyone | Workaround | Interface text, dates and EGP prices in both languages. Product, category and brand names exist in one language only |
| SH-10 | Lists: search, filter, sort, page | Everyone | Ready | Page counts follow the filters (B4), so numbered pages work |

**Password reset flow (SH-02):** enter email → receive a 6-digit code → enter the code → set a new password → signed in. The code lasts 10 minutes **for all steps together**, so show a countdown and a "send a new code" action. After 30 attempts in an hour the API answers 429.

**Shared pages:** sign in, forgotten password, profile and password, not found, no permission, general error. Every list and detail page needs loading, empty and error states.

**Deactivate account is left out:** the endpoint exists but has no effect (B7).

---

## 3. Client

### Pages

| ID | Page | Access | Status | Actions |
|---|---|---|---|---|
| CL-01 | Home | Guest | Ready | Browse categories, brands, newest and best-selling products |
| CL-02 | Product list | Guest | Ready | Filter by category, subcategory, brand, price and availability; sort; search |
| CL-03 | Product details | Guest | Ready | View gallery, colours, price, sale price, stock and reviews; add to cart or wishlist |
| CL-04 | Sign up | Guest | Ready | Create an account; signed in immediately |
| CL-05 | Cart | Client | Workaround | Change quantity, remove a line, clear, apply a coupon |
| CL-06 | Checkout (cash) | Client | Workaround | Choose a saved address or enter one, review, place the order |
| CL-07 | Order confirmation | Client | Ready | See the new order |
| CL-08 | My orders | Client | Ready | List and filter own orders |
| CL-09 | Order details | Client | Ready | View items, address, payment and delivery |
| CL-10 | Wishlist | Client | Ready | View, add, remove |
| CL-11 | My addresses | Client | Workaround | Add and delete. Editing means adding a new one and deleting the old one |
| CL-12 | My reviews | Client | Ready | Add, edit and delete own reviews, from here or from the product page |
| CL-13 | Card payment | Client | **Blocked** | Release 2, needs B5 |

### User flows

**Buy with cash:** product → choose a colour → add to cart → (sign in if a guest) → cart → apply a coupon → checkout → address → review → place the order → confirmation.

**Review a product:** product page → write a review if there is none yet, otherwise edit or delete the existing one.

**Guest adds to cart or wishlist:** ask them to sign in, then return to the same product. The backend has no guest cart.

### Endpoints

| Feature | Endpoints |
|---|---|
| Browsing | `GET /categories`, `GET /categories/:id/subcategories`, `GET /brands`, `GET /products`, `GET /products/:id` |
| Sign up | `POST /auth/signup` |
| Cart | `GET`, `POST`, `DELETE /cart`; `PUT`, `DELETE /cart/:itemId`; `PUT /cart/applyCoupon` |
| Orders | `POST /orders/:cartId`, `GET /orders`, `GET /orders/:id` |
| Wishlist | `GET`, `POST /wishlist`; `DELETE /wishlist/:productId` |
| Addresses | `GET`, `POST /addresses`; `DELETE /addresses/:addressId` |
| Reviews | `GET /products/:id/reviews`, `GET /reviews?user=<id>`, `POST /products/:id/reviews`, `PUT` and `DELETE /reviews/:id` |

### Business rules that affect the UI

**Catalog**
- Show a rating only when `ratingsQuantity` is above 0; unrated products return 1 or 0 (OQ-26).
- `brand` and `subcategories` on a product are ids. Take their names from the brand and subcategory lists.
- Treat stock of 0 or less as "out of stock" and disable adding. The backend also refuses it with a 400 that names the available quantity.

**Cart**
- `GET /cart` returns 404 when there is no cart yet: show an empty cart, not an error.
- Cart lines hold only product ids. Load names and images in one request with `GET /products?_id=<id>&_id=<id>`, in batches of up to 20.
- The same product in two colours is two lines. If a product has colours, require a choice.
- Adding always adds **one**. For more, set the quantity on the cart line afterwards.
- Quantities are whole numbers of 1 or more, up to the available stock across all colours.
- **Any cart change removes the coupon.** Tell the client and offer to apply it again.
- Prices are fixed when a line is first added, so they can differ from the product page (OQ-15).
- A deleted product can remain in a cart. Mark the line as unavailable and require its removal; the order is refused with a 404 until then.

**Checkout and orders**
- Stock can run out between the cart and the order. Show the backend's message and send the client back to the cart.
- The backend accepts an order without an address and with an empty cart. **The frontend must prevent both.**
- Saved addresses are not linked to orders: copy the chosen one into the request.
- Block repeated clicks on "Place order", and refresh the cart afterwards because it is deleted.
- Tax and shipping are always 0; do not show them as charges.
- Status comes from two values: `isPaid` and `isDelivered`. For cash, "unpaid" should read "Pay on delivery".
- Clients cannot cancel an order. Say so before they place it.
- A deleted product appears in old orders as `null`: show "Product no longer available" with the original price.

**Reviews**
- One review per product, with a rating of 1–5 and an optional title. No purchase is required today (D1).

### Dependencies
- Cart, wishlist, checkout, orders, addresses and writing reviews need sign-in (SH-01, CL-04).
- Checkout needs the cart, and an address from CL-11 or typed in.
- All browsing needs products created in the dashboard (MG-02 to MG-05).

---

## 4. Manager

Managers work only in `/dashboard`. They can browse the store, but the backend refuses them the cart, wishlist, addresses and ordering, so hide those actions.

### Pages

| ID | Page | Status | Actions |
|---|---|---|---|
| MG-01 | Dashboard home | Workaround | Newest orders, orders waiting for action, shortcuts. No totals or charts: there is no statistics endpoint |
| MG-02 | Products | Ready | List, search, create, edit |
| MG-03 | Categories | Ready | List, create, edit |
| MG-04 | Subcategories | Ready | List by category, create, edit |
| MG-05 | Brands | Ready | List, create, edit |
| MG-06 | Coupons | Workaround | List, create, edit, delete |
| MG-07 | Orders | Ready | List; filter by paid, delivered, payment type and date |
| MG-08 | Order details | Workaround | View; mark as paid; mark as delivered |
| MG-09 | Reviews | Ready | List by product, delete |

### User flows

**Add a product:** make sure the category exists → optional subcategories and brand → enter details → upload a cover and up to 4 images → save → check it in the store.

**Handle a cash order:** orders waiting for delivery → open → mark as delivered → mark as paid when the cash is received. The backend accepts any sequence (D2).

**Handle a card order (release 2):** it arrives already paid → mark as delivered.

### Endpoints

| Feature | Endpoints |
|---|---|
| Catalog | `GET`, `POST` on `/products`, `/categories`, `/subcategories`, `/brands`; `GET`, `PUT` on the same with `/:id` |
| Coupons | `GET`, `POST /coupons`; `GET`, `PUT`, `DELETE /coupons/:id` |
| Orders | `GET /orders`, `GET /orders?_id=<id>`, `PUT /orders/:id/pay`, `PUT /orders/:id/deliver` |
| Reviews | `GET /reviews`, `DELETE /reviews/:id` |

### Business rules that affect the UI

**Catalog**
- **No delete buttons for catalog items:** only admins may delete them.
- Names must be unique, and subcategory names must be unique across *all* categories. A duplicate returns 409.
- The form must check these rules itself, so that users see mistakes before sending. The backend does not check them all:

| Field | Rule for the form |
|---|---|
| Product title / description | 3–100 / 20–2000 characters |
| Price | 0–100000 |
| Sale price | Below the price, on create and edit. Leave empty for no sale |
| Quantity | Whole number, 0 or more |
| Subcategories | Only those of the chosen category; clear them when the category changes |
| Category name | 3–32 characters |
| Brand and subcategory name | 2–32 characters |

- Uploading gallery images **replaces the whole gallery**: warn first.
- Do not show fields for `sold` or ratings, although the backend accepts them.

**Coupons**
- Discount is a whole percentage of 1–100 and the expiry must be in the future; the backend accepts 0 and past dates. Names are saved in capitals.
- There are no usage limits, and orders do not record the coupon used, so usage cannot be shown.

**Orders**
- Paid and delivered **cannot be undone**. Ask for confirmation, and hide each button once done; repeating it would overwrite the date.
- `GET /orders/:id` refuses staff (OQ-23). Use `GET /orders?_id=<id>`, which returns a list with one order.

### Dependencies
- Products need at least one category. Subcategories need a category.
- Orders appear only once clients can check out (CL-06).
- Coupons are useful once the cart exists (CL-05).

---

## 5. Admin

Admins have **every manager page (MG-01 to MG-09)**, plus the following.

### Pages

| ID | Page | Status | Actions |
|---|---|---|---|
| AD-01 | Delete catalog items | Ready | Delete products, categories, subcategories and brands, from the manager pages |
| AD-02 | Users | Ready | List, search by name, filter by role, delete |
| AD-03 | Create user | Ready | Create a client, manager or admin, with an optional photo |
| AD-04 | Edit user | Ready | Change name, email, phone, role and photo; see the user's orders |
| AD-05 | Set a user's password | **Blocked** | Needs the user's *current* password, so it cannot help someone who forgot it (B7). Use the password reset email instead |

### User flows

**Add a manager:** users → create → enter details and a phone → role "manager" → give them the password privately → they sign in and change it.

**Delete a category:** check whether products or subcategories use it → warn → confirm → delete.

### Endpoints

| Feature | Endpoints |
|---|---|
| Delete catalog items | `DELETE` on `/products/:id`, `/categories/:id`, `/subcategories/:id`, `/brands/:id` |
| Users | `GET`, `POST /users`; `GET`, `PUT`, `DELETE /users/:id`; `GET /orders?user=<id>` |

### Business rules that affect the UI
- **Deleting is permanent and does not clean up related records** (OQ-25). First count the affected items with `GET /products?category=<id>` or similar, and advise against deleting when there are any.
- **The backend lets admins delete or demote themselves**, even the last admin. The frontend must block both on the admin's own account.
- Create and edit both require an email and an Egyptian or Saudi phone.
- Offer the role as a fixed list: on edit, the backend does not check it.
- **Do not allow `$` in passwords.** A user created through a form with a photo could not sign in (OQ-20). Apply this to every password form.
- The first admin must be set directly in the database.

### Dependencies
- Depends on all manager pages, and on SH-07 for separating the two staff roles.

---

## 6. Missing backend capabilities

No endpoint exists for these, so they are **out of scope** unless you decide otherwise.

| Area | Missing |
|---|---|
| Orders | Cancel, refund, return, tracking, undo paid or delivered |
| Email | Order confirmation, email verification |
| Store | Guest cart or checkout, translated product data, stock alerts |
| Prices | Shipping and tax calculation, coupon usage limits |
| Reports | Sales totals, charts, best clients |
| Account | Server-side sign-out, token refresh, photo upload for clients |
| Reviews | Written comments (only a title and rating), approval before publishing |

## 7. Backend work

### Before release 1: done

| ID | Work | Why | Result |
|---|---|---|---|
| B1 | Charge `priceAfterDiscount` in the cart, and check it on product edit (OQ-15) | Your decision on sale prices | Clients pay the sale price. Lines already in a cart keep their old price |
| B2 | Check stock when adding to the cart and when ordering (OQ-13) | Prevents selling items that do not exist | Refused with a clear message. Two clients buying the last item at the same moment can still both succeed |
| B3 | Return 400 or 409 instead of 500 for user mistakes, and mount the unused validators (OQ-14, OQ-16, OQ-22) | Clear form errors | 400 for invalid data, 409 for duplicates, 404 for missing records |
| B4 | Count pages after filtering (OQ-29) | Correct page numbers | Numbered pages work with filters and search |

These were tested with a simulated database, not the real one.

### Release 2: card payment

| ID | Work | Why |
|---|---|---|
| B5 | Make checkout a `POST`; return clients to the frontend; keep the order equal to what was paid (OQ-11, OQ-17, OQ-31) | Today a browser cannot start a payment. If the cart changes during payment, the order can differ from the amount paid, or never be created |

### Later improvements

| ID | Work | Improves |
|---|---|---|
| B6 | Let staff use `GET /orders/:id` (OQ-23); return product details with the cart; accept `quantity` when adding (OQ-16); edit addresses | Fewer requests and simpler screens |
| B7 | Make account deactivation work (OQ-19); let admins reset passwords (OQ-27) | Adds two features that are left out now |
| B8 | Protect related records on delete (OQ-25) and the last admin | Moves safety from the frontend to the backend |

## 8. Dependencies and build order

```mermaid
flowchart TD
    F[Foundation: languages, API client, errors] --> A[Sign in, sign up, roles]
    F --> P[Store browsing]
    A --> C[Dashboard: catalog]
    C -->|supplies products| P
    A --> K[Cart]
    P --> K
    B[B1 and B2: price and stock] --> K
    A --> D[Addresses]
    K --> O[Cash checkout]
    D --> O
    O --> S[Client orders]
    O --> M[Dashboard: orders]
    A --> W[Wishlist and reviews]
    P --> W
    A --> U[Admin: users]
    C --> Q[Coupons]
    Q --> K
    O --> R2[Release 2: card payment]
    B5[B5: payment changes] --> R2
```

| Step | Build | Result |
|---|---|---|
| 1 | SH-01 to SH-10, CL-04 | Everyone can sign in, in both languages |
| 2 | MG-02 to MG-05, AD-01 | Staff can fill the store |
| 3 | CL-01 to CL-03 | Guests can browse |
| 4 | CL-05 to CL-09, CL-11 (B1 and B2 are done) | Clients can buy with cash |
| 5 | MG-01, MG-07, MG-08 | Staff can handle orders |
| 6 | MG-06, MG-09, CL-10, CL-12, AD-02 to AD-04 | Release 1 complete |
| 7 | CL-13 (after B5) | Release 2: card payment |

Right-to-left layout belongs in step 1, because adding it later means revisiting every page.

## 9. Working decisions

The recommendations below are the working defaults for the approved scope. Any of them can still be changed.

| ID | Question | Recommendation |
|---|---|---|
| D1 | Must a client have bought a product to review it? (OQ-09) | Yes, eventually; it needs backend work. Launch without it |
| D2 | Must an order be paid before delivery? (OQ-24) | No. Cash is normally collected at delivery |
| D3 | What happens when stock runs out? (OQ-13) | Refuse both adding and ordering; no backorders |
| D4 | Should managers delete coupons? (OQ-32) | Keep it; deleting a coupon does not change past orders |
| D5 | Will clients outside Egypt and Saudi Arabia order? (OQ-30) | Keep the two countries for release 1 |

## 10. Endpoint coverage

All 63 routes under `/api/v1`, taken from [`routes/`](../routes/index.js).

| Endpoint | Role | Feature |
|---|---|---|
| `POST /auth/signup` | Public | CL-04 |
| `POST /auth/login` | Public | SH-01 |
| `POST /auth/forgotPassword` | Public | SH-02 |
| `POST /auth/verifyResetCode` | Public | SH-02 |
| `PUT /auth/resetPassword` | Public | SH-02 |
| `GET /users/getMe` | Signed in | SH-03 |
| `PUT /users/updateMe` | Signed in | SH-05 |
| `PUT /users/changeMyPassword` | Signed in | SH-06 |
| `DELETE /users/deleteMe` | Signed in | Not used: no effect (B7) |
| `GET /users` | Admin | AD-02 |
| `POST /users` | Admin | AD-03 |
| `GET /users/:id` | Admin | AD-04 |
| `PUT /users/:id` | Admin | AD-04 |
| `DELETE /users/:id` | Admin | AD-02 |
| `PUT /users/changePassword/:id` | Admin | Not used: AD-05, blocked (B7) |
| `GET /categories` | Public | CL-01, CL-02, MG-03 |
| `GET /categories/:id` | Public | CL-02, MG-03 |
| `POST /categories` | Manager, Admin | MG-03 |
| `PUT /categories/:id` | Manager, Admin | MG-03 |
| `DELETE /categories/:id` | Admin | AD-01 |
| `GET /subcategories` | Public | CL-02, CL-03, MG-04 |
| `GET /subcategories/:id` | Public | MG-04 |
| `POST /subcategories` | Manager, Admin | MG-04 |
| `PUT /subcategories/:id` | Manager, Admin | MG-04 |
| `DELETE /subcategories/:id` | Admin | AD-01 |
| `GET /brands` | Public | CL-01, CL-02, CL-03, MG-05 |
| `GET /brands/:id` | Public | MG-05 |
| `POST /brands` | Manager, Admin | MG-05 |
| `PUT /brands/:id` | Manager, Admin | MG-05 |
| `DELETE /brands/:id` | Admin | AD-01 |
| `GET /products` | Public | CL-01, CL-02, CL-05, MG-02 |
| `GET /products/:id` | Public | CL-03, MG-02 |
| `POST /products` | Manager, Admin | MG-02 |
| `PUT /products/:id` | Manager, Admin | MG-02 |
| `DELETE /products/:id` | Admin | AD-01 |
| `GET /reviews` | Public | CL-12, MG-09 |
| `GET /reviews/:id` | Public | Not used: lists already contain the data |
| `POST /reviews` | Client | CL-12 |
| `PUT /reviews/:id` | Client | CL-12 |
| `DELETE /reviews/:id` | Client, Manager, Admin | CL-12, MG-09 |
| `GET /wishlist` | Client | CL-10 |
| `POST /wishlist` | Client | CL-10 |
| `DELETE /wishlist/:productId` | Client | CL-10 |
| `GET /addresses` | Client | CL-11, CL-06 |
| `POST /addresses` | Client | CL-11 |
| `DELETE /addresses/:addressId` | Client | CL-11 |
| `GET /cart` | Client | CL-05 |
| `POST /cart` | Client | CL-03, CL-05 |
| `DELETE /cart` | Client | CL-05 |
| `PUT /cart/applyCoupon` | Client | CL-05 |
| `PUT /cart/:itemId` | Client | CL-05 |
| `DELETE /cart/:itemId` | Client | CL-05 |
| `GET /coupons` | Manager, Admin | MG-06 |
| `POST /coupons` | Manager, Admin | MG-06 |
| `GET /coupons/:id` | Manager, Admin | MG-06 |
| `PUT /coupons/:id` | Manager, Admin | MG-06 |
| `DELETE /coupons/:id` | Manager, Admin | MG-06 |
| `GET /orders` | Client, Manager, Admin | CL-08, MG-01, MG-07, MG-08 |
| `POST /orders/:id` | Client | CL-06 |
| `GET /orders/:id` | Client | CL-07, CL-09 |
| `GET /orders/checkout-session/:id` | Client | CL-13, blocked (B5) |
| `PUT /orders/:id/pay` | Manager, Admin | MG-08 |
| `PUT /orders/:id/deliver` | Manager, Admin | MG-08 |

Reviews are also available under `/products/:productId/reviews`, and subcategories under `/categories/:categoryId/subcategories`. `POST /webhook-checkout` is called by Stripe, never by the frontend.

**How the workarounds were checked:** the filters used here (several product ids, one order by id, orders by status, reviews by user) were run against the real application code with a simulated database. Try them once against your real database before building on them. The limit of 20 ids per request is a precaution, not a measured limit.
