# User Flows

What each role does in the frontend, page by page. **Status: approved on 2026-12-31.**

> **The request mentioned appointment booking.** This project is an online store with no appointments, so the matching lifecycle here is the **order**: from cart to delivery and payment. See [section 3](#3-order-lifecycle).

## 1. How to read this

- Codes such as `CL-05` are features in [feature-scope.md](feature-scope.md). `OQ-xx` refers to [open-questions.md](open-questions.md), and B5 to B8 to the [backend work list](feature-scope.md#7-backend-work). Field rules are in [api.md](api.md), and the backend's own steps are in [business-flows.md](business-flows.md).
- **Frontend rule** marks something the backend does **not** enforce, so the frontend must.
- Page paths are proposals, to be settled in the architecture step.
- API paths leave out `/api/v1`.

**Roles:** guest (not signed in), client (`user` in the backend), manager, admin.

### Page map

```mermaid
flowchart LR
    subgraph Public
        H["/ Home"] --> L["/products List"] --> P["/products/:id Details"]
        SI["/sign-in"] --- SU["/sign-up"]
        SI --- FP["/forgot-password"]
    end
    subgraph Client
        C["/cart"] --> CO["/checkout"] --> OC["/orders/:id/confirmation"]
        O["/orders"] --> OD["/orders/:id"]
        W["/wishlist"]
        AC["/account: profile, password, addresses, reviews"]
    end
    subgraph Staff["Dashboard: manager and admin"]
        DH["/dashboard"] --> DO["/dashboard/orders"] --> DOD["/dashboard/orders/:id"]
        DH --> DC["/dashboard/products, categories, subcategories, brands"]
        DH --> DQ["/dashboard/coupons, reviews"]
        DH --> DU["/dashboard/users: admin only"]
        DH --> DP["/dashboard/account"]
    end
    P --> C
    SI -->|client| H
    SI -->|manager or admin| DH
```

---

## 2. Rules for every journey

These apply everywhere and are not repeated below. The journeys list only their own errors.

| Situation | What the user sees |
|---|---|
| Loading | A placeholder. Buttons that send data are disabled until the answer arrives |
| Empty list | A short message with a next step, such as "No orders yet. Start shopping" |
| 400 with `errors[]` | Each message beside its field. Choose the text by field name, because some backend messages name the wrong thing (an empty address name returns "Brand required") |
| 400 with `message` | One message above the form |
| 401 on a protected page | Delete the token, open sign-in with "Please sign in again", then return to the same page |
| 403 | A "no permission" page with a link to the user's own area. Load `GET /users/getMe` again, because the role may have changed |
| 404 for one item | "Not found", with a link back to the list |
| 409 | "This name is already used", beside the field |
| 429 (plain text) | "Too many attempts. Try again later" |
| 500 or no connection | "Something went wrong", with a retry button. Keep what the user typed |

**After a lost connection:** repeat loading requests freely. Before repeating a request that creates or changes something, reload the data and check whether it already happened.

### When a session ends or changes

| Event | Effect on open sessions |
|---|---|
| Token expires, or the user is deleted | Next request returns 401 |
| Password changed or reset | Other devices get 401. The current device continues with the **new token** from the response |
| Role changed by an admin | Applies from the next request, with the same token: pages of the old role return 403 |
| Sign out | The frontend deletes the token. The token itself stays valid until it expires |

---

## 3. Order lifecycle

### 3.1 States

An order has two independent values, `isPaid` and `isDelivered`. Neither can be undone.

```mermaid
stateDiagram-v2
    [*] --> Cart: first product added
    Cart --> Cart: change items or apply a coupon
    Cart --> [*]: cart cleared
    Cart --> Placed: client places a cash order
    Placed --> Delivered: staff mark as delivered
    Placed --> Paid: staff mark as paid
    Delivered --> Complete: staff mark as paid
    Paid --> Complete: staff mark as delivered
    Complete --> [*]
```

With card payment (release 2), an order starts in **Paid**.

| State | `isPaid` | `isDelivered` | Client sees | Staff see | Staff can |
|---|---|---|---|---|---|
| Placed | no | no | Preparing · Pay on delivery | To deliver · Unpaid | Mark delivered, mark paid |
| Delivered | no | yes | Delivered · Payment pending | **Payment to collect** | Mark paid |
| Paid | yes | no | Preparing · Paid | To deliver · Paid | Mark delivered |
| Complete | yes | yes | Delivered · Paid | Complete | Nothing |

### 3.2 Overview: from product to completed order

```mermaid
flowchart TD
    A[Product page] --> B{Signed in?}
    B -->|guest| S[Sign in or sign up] --> R{Role?}
    R -->|manager or admin| DB[Dashboard: staff cannot buy]
    R -->|client| A
    B -->|client| C[Add to cart]
    C --> D{Enough stock?}
    D -->|no, 400| E[Show available quantity] --> A
    D -->|yes| F[Cart]
    F --> G[Change items, then apply coupon]
    G --> H[Checkout: choose address and review]
    H --> I[Place order]
    I --> J{Result}
    J -->|400 low stock or 404 deleted product| F
    J -->|no answer| K[Check the orders list] --> L
    J -->|200| L[Order placed]
    L --> M[Staff mark as delivered]
    M --> N[Staff mark as paid]
    N --> Z[Complete]
```

### 3.3 Client: build the cart (CL-03, CL-05)

**Entry point:** "Add to cart" on a product, or the cart icon. **Permission:** client only.

| Page | User action | API call | Success |
|---|---|---|---|
| Product | Choose a colour if there are any, then add | `POST /cart` | "Added to cart", and the cart count changes |
| Cart | Open | `GET /cart`, then `GET /products?_id=<id>&_id=<id>` for names, images and stock | Lines, prices and total |
| Cart | Change a quantity | `PUT /cart/:itemId` | New total |
| Cart | Remove a line | `DELETE /cart/:itemId` | New total |
| Cart | Clear the cart, after confirming | `DELETE /cart` | Empty cart |
| Cart | Apply a coupon | `PUT /cart/applyCoupon` | Old total, discount and new total |

**Error states**

| Error | What the user sees |
|---|---|
| `GET /cart` returns 404 | An empty cart, **not** an error |
| 400 `Not enough quantity of …, available: N` | "Only N available". The cart keeps its previous quantity |
| 404 on adding, or a line whose product is missing from the product request | "No longer available". The only action on that line is remove |
| 400 `Coupon is expired or invalid` | The message beside the coupon field. The total does not change |

**Alternative flows**
- **More than one item:** each add means one. The client raises the quantity in the cart.
- **Two colours of one product:** two lines that share the same stock.
- **Cart changed after a coupon:** the backend removes the coupon. Say "Your coupon was removed because the cart changed", with an "Apply again" button.
- **Coupon expires after it was applied:** the discount stays until the cart changes.
- **Price changed since adding:** the cart keeps its first price, and adding the same product again uses that price too. To get the new price, the client removes the line and adds the product again. Show a notice when the prices differ.

**Frontend rules:** require a colour when the product has colours. Block checkout while the cart is empty or a line is unavailable.

### 3.4 Client: place a cash order (CL-06, CL-07)

**Entry point:** "Checkout" in the cart. **Permission:** client, and only with their own cart.

| Page | User action | API call | Success |
|---|---|---|---|
| Checkout | Open | `GET /cart`, `GET /addresses` | Order summary and saved addresses |
| Checkout | Choose an address, or type one | none | Address shown in the summary |
| Checkout | Optional: save the new address | `POST /addresses` | Saved for next time |
| Checkout | Press "Place order" | `POST /orders/:cartId` with `shippingAddress` | 200 with the new order; the cart is now deleted |
| Confirmation | View | `GET /orders/:id` | Order number, items, address, total, "Pay on delivery" |

**What happens at "Place order"**

```mermaid
sequenceDiagram
    actor C as Client
    participant F as Frontend
    participant A as API
    C->>F: Place order
    F->>F: Check cart and address, disable button
    F->>A: POST /orders/:cartId
    alt 200
        A-->>F: Order created, cart deleted
        F-->>C: Confirmation page
    else 400 or 404
        A-->>F: Low stock, deleted product or missing cart
        F-->>C: Back to the cart with the reason
    else No answer
        F->>A: GET /cart and GET /orders
        A-->>F: Current cart and newest orders
        F-->>C: Confirmation if the cart is gone and a new order exists, otherwise try again
    end
```

**Error states**

| Error | What the user sees |
|---|---|
| 400 `Not enough quantity of …, available: N` | Back to the cart, with that product marked |
| 404 `There is no product for this id: …` | Back to the cart, with that line marked for removal |
| 404 `There is no cart with this id` | The cart was already ordered or cleared, perhaps in another tab. Open "My orders" |

**Alternative flows**
- **No saved address:** show the address form directly.
- **Client leaves checkout:** the cart is kept.
- **Another client buys the last item first:** the order is refused. In rare cases both orders succeed (OQ-13), and staff must contact one client.

**Frontend rules**
- Require an address, and check its phone as an Egyptian or Saudi number. **The backend accepts an order with no address.**
- Refuse an empty cart. **The backend accepts it.**
- Send the address fields themselves; an address id is ignored.
- Say before the order is placed: "Orders cannot be cancelled online."

### 3.5 Client: follow an order (CL-08, CL-09)

**Entry point:** "My orders", or the confirmation page. **Permission:** client, own orders only.

| Page | User action | API call | Success |
|---|---|---|---|
| My orders | Open, filter by delivered or paid | `GET /orders` | Own orders, newest first |
| Order details | Open one | `GET /orders/:id` | Items, address, total, and the state from [3.1](#31-states) with its dates |

**Error states:** 404 for an order that does not exist **or belongs to someone else**. Show the same "Order not found" for both.

**Alternative flows**
- **Deleted product:** show "Product no longer available", with the price paid.
- **No emails are sent**, so the client returns to this page for news.
- **Total lower than the sum of the lines:** show the difference as "Discount". The order does not store the coupon name.

### 3.6 Staff: handle an order (MG-07, MG-08)

**Entry point:** "Orders" in the dashboard. **Permission:** manager and admin.

```mermaid
flowchart TD
    A[Orders list] --> B[Filter: not delivered]
    B --> C[Open order]
    C --> D{Payment type}
    D -->|cash| E[Prepare and deliver]
    E --> F[Mark as delivered] --> G{Cash received?}
    G -->|yes| H[Mark as paid] --> Z[Complete]
    G -->|not yet| I[Stays in: payment to collect] --> H
    D -->|card, release 2| J[Already paid: prepare and deliver] --> K[Mark as delivered] --> Z
```

| Page | User action | API call | Success |
|---|---|---|---|
| Orders | Open "To deliver" | `GET /orders?isDelivered=false` | Orders waiting for delivery |
| Orders | Open "Payment to collect" | `GET /orders?isDelivered=true&isPaid=false` | Delivered but unpaid orders |
| Order details | Open one | `GET /orders?_id=<id>` | Client's contact details, items, address and total |
| Order details | Mark as delivered, then confirm | `PUT /orders/:id/deliver` | "Delivered" with its date; the button disappears |
| Order details | Mark as paid, then confirm | `PUT /orders/:id/pay` | "Paid" with its date; the button disappears |

**Error states**

| Error | What the user sees |
|---|---|
| Details request returns an empty list | "Order not found". This request never returns 404 |
| 404 on an action | "Order not found", then the list |

**Alternative flows**
- **Paid before delivery:** allowed. The backend accepts either order (OQ-24).
- **Two staff members open the same order:** reload it when the confirmation opens, and stop if the action is already done. Repeating an action succeeds but **replaces the original date**.
- **Client account deleted:** show "Deleted client", and use the phone in the shipping address.
- **No address on the order:** show a warning, and use the client's account phone if there is one.

**Permission restrictions:** `GET /orders/:id` returns 403 for staff (OQ-23), so use the filter above. Staff cannot create orders.

**Frontend rules:** ask for confirmation with "This cannot be undone", and hide an action once it is done.

### 3.7 What nobody can do today

| Request | What the interface says or does |
|---|---|
| Client wants to cancel or return | No button. Show the store's contact details, which **you need to provide** |
| Change the address or items after ordering | Same as above |
| Staff marked the wrong order | No undo. The confirmation shows the order number, client and total to prevent it |
| Staff want to cancel or refund | Not available. The order stays in the list, and its stock is not returned automatically |
| Admin wants to delete an order | Not available |

Cancelling is the largest gap: an order that will never be delivered stays in "To deliver" forever.

### 3.8 Card payment: release 2 (CL-13)

**Blocked by B5.** This is the intended journey, not current behaviour.

```mermaid
flowchart TD
    A[Checkout: choose card] --> B[Request a payment session]
    B --> C[Stripe payment page]
    C -->|cancels| D[Back to the cart, still intact]
    C -->|card refused| C
    C -->|pays| E[Return to: confirming your payment]
    E --> F{Order visible yet?}
    F -->|yes| G[Confirmation: paid]
    F -->|not yet| H[Check again for a short time] --> F
    F -->|still not| I[Payment received, order is on its way: contact us if it does not appear]
```

Today the session comes from `GET /orders/checkout-session/:cartId`, which a browser cannot use because it needs a body on a GET (OQ-11). Stripe also returns the client to the API's address instead of the frontend (OQ-31).

---

## 4. Guest journeys

**Permission:** guests can use public pages only. Any other page opens sign-in.

### G1. Browse and search (CL-01, CL-02, CL-03, SH-10)

**Entry point:** home page, search engine or shared link.

| Page | User action | API call | Success |
|---|---|---|---|
| Home | Open | `GET /categories`, `GET /brands`, `GET /products?sort=-sold` | Categories, brands and best sellers |
| List | Choose a category | `GET /products?category=<id>`, `GET /categories/:id/subcategories` | Products and subcategory filters |
| List | Search, filter, sort, change page | `GET /products` with parameters | Matching products and page count |
| Details | Open a product | `GET /products/:id`, `GET /subcategories`, `GET /brands` | Gallery, price, stock and reviews |

**Error states:** an invalid filter in the link (400) → clear the filters and show all products. A deleted product (404) → "Product not found".

**Alternative flows:** no results → suggest clearing filters. Out of stock → disable "Add to cart". No reviews → "No reviews yet" instead of a rating (OQ-26). Filters live in the page address, so links can be shared.

### G2. Sign up (CL-04)

**Entry point:** "Sign up", or the sign-in page.

| Page | User action | API call | Success |
|---|---|---|---|
| Sign up | Enter name, email and password twice | `POST /auth/signup` | Signed in immediately as a client, then back to the previous page |

**Error states:** 400 for a used email (`E-mail already exist`, with a link to sign in), a short password or passwords that do not match.

**Alternative flows:** an already signed-in user is sent to their own area. New accounts are always clients; only an admin can create staff.

**Frontend rule:** do not allow `$` in passwords (OQ-20), on every password form.

### G3. Sign in and sign out (SH-01, SH-03, SH-04, SH-07)

**Entry point:** "Sign in", a protected page, or an expired session.

```mermaid
flowchart TD
    A[Sign-in page] --> B[POST /auth/login]
    B -->|401| C[Incorrect email or password] --> A
    B -->|200| D{Role}
    D -->|client| E[Previous page, or home]
    D -->|manager or admin| F{Came from a dashboard page they may open?}
    F -->|yes| G[That page]
    F -->|no| H[Dashboard home]
```

| Page | User action | API call | Success |
|---|---|---|---|
| Sign in | Enter email and password | `POST /auth/login` | Token stored, then the area for the role |
| Any | Reopen the app later | `GET /users/getMe` | Session restored |
| Any | Sign out | none | Token and stored data deleted, then home |

**Error states:** 401 `Incorrect email or password`. Do not say which one is wrong.

### G4. Recover a password (SH-02)

**Entry point:** "Forgotten password?" on the sign-in page.

| Page | User action | API call | Success |
|---|---|---|---|
| Step 1 | Enter the email | `POST /auth/forgotPassword` | "Code sent", and a 10-minute countdown |
| Step 2 | Enter the 6-digit code | `POST /auth/verifyResetCode` | Password form |
| Step 3 | Enter a new password | `PUT /auth/resetPassword`, then `GET /users/getMe` | Signed in, then the area for the role |

The last step returns only a token, so `getMe` is needed to learn the role.

**Error states**

| Error | What the user sees |
|---|---|
| Step 1: 404 | "No account uses this email" |
| Step 1: 500 | "The email could not be sent. Try again" |
| Step 2: 404 | "Wrong or expired code", with "Send a new code" |
| Step 3: 400 | Password too short, or the 10 minutes ended: start again |
| Steps 2 and 3: 429 | "Too many attempts. Try again in an hour" |

**Alternative flows:** a new code cancels the old one and restarts the countdown. If the page is reloaded, start again from step 1.

### G5. Try to buy or save as a guest

**Entry point:** "Add to cart" or the wishlist heart, while signed out.

1. Open sign-in with "Sign in to add this product", and remember the product and colour.
2. **A client** returns to the product, with the colour still chosen, and presses the button again.
3. **A manager or admin** goes to the dashboard, because staff cannot buy.

There is no guest cart in the backend.

---

## 5. Client journeys

Cart, checkout and orders are in [section 3](#3-order-lifecycle). **Permission:** everything here needs the client role, except C4, which every signed-in user has.

### C1. Wishlist (CL-10)

**Entry point:** the heart on a product, or "Wishlist".

| Page | User action | API call | Success |
|---|---|---|---|
| Product or list | Press the heart | `POST /wishlist` | Filled heart |
| Product or list | Press it again | `DELETE /wishlist/:productId` | Empty heart |
| Wishlist | Open | `GET /wishlist` | Saved products |
| Wishlist | Add one to the cart | `POST /cart` | Added; it also stays in the wishlist |

**Error states:** 400 when the product was deleted → "No longer available".

**Alternative flows:** `GET /users/getMe` includes the wishlist ids, so hearts can be filled without another request. Out-of-stock products stay listed, with "Add to cart" disabled. Products with colours open the product page to choose one.

### C2. Addresses (CL-11)

**Entry point:** "Addresses" in the account, or checkout.

| Page | User action | API call | Success |
|---|---|---|---|
| Addresses | Open | `GET /addresses` | Saved addresses |
| Addresses | Add one | `POST /addresses` | New address in the list |
| Addresses | Delete one, after confirming | `DELETE /addresses/:addressId` | Removed. Past orders keep their own copy |

**Error states:** 400 for a repeated name, missing details, or a phone that is not Egyptian or Saudi.

**Alternative flow, editing:** there is no edit endpoint. Save the new version first, under a different name, then delete the old one, so a failure never loses the address.

### C3. Reviews (CL-12)

**Entry point:** product page, or "My reviews".

```mermaid
flowchart TD
    A[Product page] --> B[GET /reviews?product=id&user=me]
    B -->|none| C[Write a review] --> D[POST /products/:id/reviews]
    B -->|one| E[Show it with edit and delete]
    E --> F[PUT /reviews/:id]
    E --> G[Confirm, then DELETE /reviews/:id]
    D --> E
    F --> E
    G --> C
```

| Page | User action | API call | Success |
|---|---|---|---|
| My reviews | Open | `GET /reviews?user=<id>` | Own reviews |
| Product | Give 1–5 stars and an optional title | `POST /products/:id/reviews` | Review shown and rating updated |
| Product or My reviews | Edit | `PUT /reviews/:id` | Updated |
| Product or My reviews | Delete, after confirming | `DELETE /reviews/:id` | Removed; a new one can be written |

**Error states:** 400 `You already created a review before` → load the existing review and offer to edit it. Someone else's review returns **400**, not 403.

**Alternative flows:** buying the product first is not required (OQ-09). Guests see reviews and a "Sign in to review" link.

### C4. Profile and password (SH-05, SH-06)

**Entry point:** the account menu, in the store or the dashboard. **Permission:** every signed-in role.

| Page | User action | API call | Success |
|---|---|---|---|
| Profile | Open | `GET /users/getMe` | Current details |
| Profile | Change name, email or phone | `PUT /users/updateMe` | "Saved" |
| Password | Enter the current and new password | `PUT /users/changeMyPassword` | Replace the stored token; other devices are signed out |

**Error states:** 400 for a used email or an invalid phone. A wrong current password arrives on the field `password`, so match the message `Incorrect current password` and show it beside the current-password field.

**Not offered:** changing the photo (no support) and deactivating the account (no effect, OQ-19).

---

## 6. Manager journeys

**Permission for all:** manager and admin. **Managers cannot** open users, delete catalog items, or use the cart, wishlist, addresses, reviews form or ordering. Order handling is in [3.6](#36-staff-handle-an-order-mg-07-mg-08).

### M1. Start the day (MG-01)

**Entry point:** sign-in.

| Page | User action | API call | Success |
|---|---|---|---|
| Dashboard | Open | `GET /orders?isDelivered=false&limit=5`, `GET /orders?isDelivered=true&isPaid=false&limit=5` | Two short lists: to deliver, and payment to collect |
| Dashboard | Choose an order or shortcut | none | Order details or the chosen page |

**Alternative flows:** nothing waiting → "All orders are handled". There are no sales totals or charts, because the backend has no statistics.

### M2. Manage the catalog (MG-02 to MG-05)

**Entry point:** "Products", "Categories", "Subcategories" or "Brands".

```mermaid
flowchart LR
    A[Category] --> B[Subcategories, optional]
    A --> D[Product]
    B --> D
    C[Brand, optional] --> D
    D --> E[Visible in the store immediately]
```

| Page | User action | API call | Success |
|---|---|---|---|
| Lists | Open, search | `GET /products`, `GET /categories`, `GET /subcategories`, `GET /brands` | Items |
| New item | Fill in and save | `POST /products`, `POST /categories`, `POST /subcategories`, `POST /brands` | "Created", then the list |
| Edit item | Open | `GET /products/:id`, `GET /categories/:id`, `GET /subcategories/:id`, `GET /brands/:id` | Filled form |
| Edit item | Change and save | `PUT /products/:id`, `PUT /categories/:id`, `PUT /subcategories/:id`, `PUT /brands/:id` | "Saved" |

**Error states**

| Error | What the user sees |
|---|---|
| 409, or 400 for a used name | "This name is already used" |
| 400 for the sale price | "The sale price must be below the price" |
| 400 for an image | "Choose image files only", or "Up to 4 gallery images" |
| 404 on save | Someone deleted the item: return to the list |

**Alternative flows**
- **No category yet:** the product form links to "Create a category" first.
- **End a sale:** clear the sale price and save. Carts already holding the product keep the old price.
- **Restock:** edit the quantity. If orders arrive while the form is open, saving replaces the newer number, so reload it before saving and warn if it changed.
- **New gallery images** replace **all** existing ones: warn first.
- **Hide a product:** not possible. Set its quantity to 0, or ask an admin to delete it.
- **Leaving with unsaved changes:** ask first.

**Permission restriction:** managers see no delete button; the backend returns 403.

**Frontend rules:** apply the [form rules in the scope](feature-scope.md#4-manager), such as only offering subcategories of the chosen category.

### M3. Manage coupons (MG-06)

**Entry point:** "Coupons".

| Page | User action | API call | Success |
|---|---|---|---|
| Coupons | Open | `GET /coupons` | List, with expired ones marked |
| New coupon | Enter name, percentage and expiry | `POST /coupons` | Created; the name is saved in capitals |
| Edit coupon | Open, change and save | `GET /coupons/:id`, `PUT /coupons/:id` | Saved |
| Coupons | Delete, after confirming | `DELETE /coupons/:id` | Removed |

**Error states:** 400 or 409 for a used name; 400 for a percentage above 100 or an invalid date.

**Alternative flows:** to stop a coupon, delete it or set a past expiry. Either way, **carts that already have the discount keep it** until they change.

**Frontend rules:** a whole percentage of 1–100. A new coupon needs a future date.

### M4. Moderate reviews (MG-09)

**Entry point:** "Reviews", or a product in the dashboard.

| Page | User action | API call | Success |
|---|---|---|---|
| Reviews | Open, choose a product | `GET /reviews`, `GET /reviews?product=<id>` | Reviews, newest first |
| Reviews | Delete, after confirming | `DELETE /reviews/:id` | Removed; the product's rating is updated |

**Error states:** 400 or 404 → already deleted, so refresh the list.

**Alternative flows:** staff cannot edit or answer a review. The client can write a new one after deletion.

---

## 7. Admin journeys

**Permission for all:** admin only. Admins also have every manager journey.

### A1. Delete a catalog item (AD-01)

**Entry point:** "Delete" on a product, category, subcategory or brand.

```mermaid
flowchart TD
    A[Press Delete] --> B[Count related products]
    B --> C{Any found?}
    C -->|yes| D[Warn with the number, and advise moving them first]
    C -->|no| E[Ask to confirm: cannot be undone]
    D -->|cancel| F[Nothing changes]
    D -->|delete anyway| E
    E -->|confirm| G[Deleted]
    E -->|cancel| F
```

| Item | Check first | API call | If deleted anyway |
|---|---|---|---|
| Category | `GET /products?category=<id>`, `GET /subcategories?category=<id>` | `DELETE /categories/:id` | Products and subcategories remain without a category |
| Subcategory | `GET /products?subcategories=<id>` | `DELETE /subcategories/:id` | Products keep an id that leads nowhere |
| Brand | `GET /products?brand=<id>` | `DELETE /brands/:id` | Same as above |
| Product | None: carts cannot be searched | `DELETE /products/:id` | Clients with it in their cart must remove it. Old orders show "no longer available" |

**Success:** the item leaves the list. **Error state:** 404 → already deleted, so refresh the list. The backend does not protect related records (OQ-25).

### A2. Manage users (AD-02, AD-03, AD-04)

**Entry point:** "Users".

| Page | User action | API call | Success |
|---|---|---|---|
| Users | Open, search by name, filter by role | `GET /users`, `GET /users?role=manager` | Users |
| New user | Enter details, role and optional photo | `POST /users` | Created |
| Edit user | Open | `GET /users/:id`, `GET /orders?user=<id>` | Details and the user's orders |
| Edit user | Change details or role | `PUT /users/:id` | Saved |
| Users | Delete, after confirming | `DELETE /users/:id` | Removed permanently |

**Error states:** 400 for a used email, an invalid or missing phone, or an invalid role on create. 404 → already deleted.

**Alternative flows**
- **Add a manager:** create the account with the role "manager", give the person their password privately, and ask them to change it after signing in. No invitation email is sent.
- **Promote or demote:** applies from the person's next request, without signing in again.
- **Clients who signed up have no phone:** the admin must add one before any edit can be saved.
- **User forgot their password:** direct them to [G4](#g4-recover-a-password-sh-02). An admin cannot set a new one without the current password (AD-05, OQ-27).
- **Delete a client with open orders:** check first, and warn. The orders remain, with "Deleted client".

**Frontend rules:** on their own account, admins cannot delete themselves or change their own role. **The backend allows both**, even for the last admin.

---

## 8. Permission matrix

✅ allowed · 👤 own data only · ❌ refused by the backend · 🔑 must sign in first (401)

| Page or action | Guest | Client | Manager | Admin |
|---|---|---|---|---|
| Browse products, categories, brands, reviews | ✅ | ✅ | ✅ | ✅ |
| Cart, coupon on the cart, checkout | 🔑 | 👤 | ❌ | ❌ |
| Wishlist and addresses | 🔑 | 👤 | ❌ | ❌ |
| Write or edit a review | 🔑 | 👤 | ❌ | ❌ |
| Delete a review | 🔑 | 👤 | ✅ | ✅ |
| List orders | 🔑 | 👤 | ✅ | ✅ |
| Open one order | 🔑 | 👤 | ✅ by filter | ✅ by filter |
| Mark an order as paid or delivered | 🔑 | ❌ | ✅ | ✅ |
| Create or edit catalog items | 🔑 | ❌ | ✅ | ✅ |
| Delete catalog items | 🔑 | ❌ | ❌ | ✅ |
| Create, edit or delete coupons | 🔑 | ❌ | ✅ | ✅ |
| Manage users | 🔑 | ❌ | ❌ | ✅ |
| Own profile and password | 🔑 | 👤 | 👤 | 👤 |

Hiding a button is only for convenience: the backend makes the final decision.

## 9. Coverage and open points

| Features | Journey |
|---|---|
| SH-01, SH-03, SH-04, SH-07 | G3, and [section 2](#2-rules-for-every-journey) |
| SH-02 | G4 |
| SH-05, SH-06 | C4 |
| SH-08 | [Section 2](#2-rules-for-every-journey) |
| SH-09 | Every page: switching language keeps the user on the same page, and what they typed |
| SH-10 | G1, and every list |
| CL-01, CL-02 | G1 |
| CL-03, CL-05 | G1, [3.3](#33-client-build-the-cart-cl-03-cl-05) |
| CL-04 | G2 |
| CL-06, CL-07 | [3.4](#34-client-place-a-cash-order-cl-06-cl-07) |
| CL-08, CL-09 | [3.5](#35-client-follow-an-order-cl-08-cl-09) |
| CL-10, CL-11, CL-12 | C1, C2, C3 |
| CL-13 | [3.8](#38-card-payment-release-2-cl-13), blocked by B5 |
| MG-01 to MG-06, MG-09 | M1, M2, M3, M4 |
| MG-07, MG-08 | [3.6](#36-staff-handle-an-order-mg-07-mg-08) |
| AD-01 to AD-04 | A1, A2 |
| AD-05 | Blocked by B7; replaced by G4 |

### Decisions

| ID | Question | Decision |
|---|---|---|
| U1 | Should orders be cancellable? It needs new backend work | **Approved, not built yet:** before launch, staff can cancel an undelivered order, and its stock returns. Sections 3.1, 3.6 and 3.7 describe today's behaviour and will change with it |
| U2 | Which contact details should clients use for cancellations and problems? | **Open:** the store owner needs to provide a phone or WhatsApp number to show on every order page |
| U3 | Where do staff go after signing in from a store page? | **Approved:** the dashboard, as described in G3 |

**How this was checked:** order, coupon, review, address, account and permission cases were run against the real application code with a simulated database. Card payment and real emails were not tested.
