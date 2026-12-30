# Business Flows

Step-by-step workflows as the backend supports them today. **⚠** marks a step that currently misbehaves; `OQ-xx` links to [open-questions.md](open-questions.md). Request details are in [api.md](api.md).

**Roles:** the request named Client, Provider and Admin. This system has **Customer** (`user`), **Manager** and **Admin**. There is no provider, seller or vendor: products belong to the store, not to a user.

---

## Customer (`user`)

### 1. Register and sign in
1. `POST /auth/signup` or `POST /auth/login`.
2. Store the returned `token` and send it as `Authorization: Bearer <token>`.
3. `GET /users/getMe` loads the profile.
4. On any 401, return to login; tokens cannot be refreshed.

### 2. Recover a password
```mermaid
sequenceDiagram
    actor C as Customer
    participant A as API
    participant M as Email
    C->>A: POST /auth/forgotPassword {email}
    A->>M: 6-digit code, valid 10 minutes
    C->>A: POST /auth/verifyResetCode {email, code}
    A-->>C: 200
    C->>A: PUT /auth/resetPassword {email, newPassword}
    A-->>C: 200 {token}, logged in
```
The code must be sent as a string. Requesting a new code cancels the previous one. The code's 10 minutes also cover the last step. Other sessions are logged out.

### 3. Browse
1. `GET /categories`, then `GET /categories/:categoryId/subcategories`.
2. `GET /products` with filters, sorting and paging.
3. `GET /products/:id` for details and reviews.

⚠ Page counts ignore filters (OQ-29). ⚠ Unrated products show a rating of 1 or 0; use `ratingsQuantity` (OQ-26).

### 4. Wishlist and addresses
- Wishlist: `POST /wishlist`, `GET /wishlist`, `DELETE /wishlist/:productId`.
- Addresses: `POST /addresses`, `GET /addresses`, `DELETE /addresses/:addressId`. To edit one, delete it and add it again.

### 5. Build a cart
1. `POST /cart` with `productId` and optionally `color`; each call adds **one**.
2. `PUT /cart/:itemId` sets an exact quantity, using the line's `_id`.
3. `GET /cart` shows it; a 404 means there is no cart yet.
4. `PUT /cart/applyCoupon` **last**: any later cart change removes the discount.

⚠ Stock is not checked (OQ-13). ⚠ The regular price is charged even if the product shows a discounted price (OQ-15).

### 6a. Pay with cash
```mermaid
sequenceDiagram
    actor C as Customer
    participant A as API
    participant D as Database
    C->>A: POST /orders/:cartId {shippingAddress}
    A->>D: read cart
    A->>D: create order (cash, unpaid)
    A->>D: lower stock, raise sold count
    A->>D: delete cart
    A-->>C: 200 order
```
⚠ Not a transaction (OQ-17).

### 6b. Pay by card
```mermaid
sequenceDiagram
    actor C as Customer
    participant A as API
    participant S as Stripe
    participant D as Database
    C->>A: GET /orders/checkout-session/:cartId {shippingAddress}
    A->>S: create session
    A-->>C: session with url
    C->>S: pays on Stripe's page
    S->>A: POST /webhook-checkout
    A->>D: create paid order, change stock, delete cart
    A-->>S: 200
```
**Not usable from a browser today:** the first step needs a body on a GET (OQ-11). Also ⚠ Stripe returns the customer to the API host (OQ-31).

After payment, the order can appear slightly later than the redirect, so the success page should allow for a delay (inferred).

### 7. Follow orders
`GET /orders` lists the customer's orders and `GET /orders/:id` opens one. Both show only the customer's own orders. Customers cannot cancel an order.

### 8. Review a product
1. `POST /products/:productId/reviews` with `rating` and optionally `title`; one per product.
2. `PUT /reviews/:id` edits it.
3. `DELETE /reviews/:id` removes it.

### 9. Manage the account
- `PUT /users/updateMe`.
- `PUT /users/changeMyPassword`: replace the stored token with the new one.
- `DELETE /users/deleteMe`. ⚠ The account keeps working (OQ-19).

---

## Manager

Managers sign in the same way but cannot use the cart, wishlist, addresses or ordering.

### 1. Maintain the catalog
1. Create a category, then subcategories, then brands.
2. Create the product as multipart, with `imageCover` and up to 4 optional `images`.
3. Update items as needed; images are optional.

Managers cannot delete catalog items.

### 2. Run coupons
Create, edit, list and delete through `/coupons`. `discount` must be 0–100.

### 3. Fulfil orders
```mermaid
flowchart LR
    A[GET /orders] --> B{Payment}
    B -->|card, already paid| D[PUT /orders/:id/deliver]
    B -->|cash| C[PUT /orders/:id/pay]
    C --> D
```
The diagram shows a sensible order, but the backend accepts these steps in any sequence and allows repeats (OQ-24). ⚠ Staff cannot open a single order (OQ-23), so work from the list.

### 4. Moderate reviews
`DELETE /reviews/:id` for any review.

---

## Admin

Admins can do everything a manager can, plus the following.

### 1. Manage users
1. `GET /users` and `GET /users/:id`.
2. `POST /users` creates an account with any role; `phone` is required.
3. `PUT /users/:id` changes details or role. `email` and `phone` are required.
4. `PUT /users/changePassword/:id` needs the user's current password (OQ-27).
5. `DELETE /users/:id` deletes the user permanently.

### 2. Delete catalog items
`DELETE` on categories, subcategories, brands and products. ⚠ Related records are not cleaned up (OQ-25).

### Becoming an admin
There is no setup script or seed for users. An existing admin can create one; the first admin must be set directly in the database.

---

## Flows that do not exist

No code was found for: order cancellation, refunds, returns, shipment tracking, order confirmation emails, email verification, logout, account reactivation, stock alerts, coupon usage tracking, or sales reports.
