# Business Logic (as implemented)

What the code actually does, reverse-engineered from source. Field-level contracts are in [api.md](api.md); defects and decisions are in [open-questions.md](open-questions.md) as `OQ-xx`.

> **Scope.** The request described an appointment booking system using Prisma, with Client, Provider and Admin roles. This repository is an **e-commerce API** using MongoDB and Mongoose, with the roles `user`, `manager` and `admin`. It contains no appointments, providers or Prisma.

## Evidence and limits

| Label | Meaning |
|---|---|
| **Confirmed** | Read directly in the source. Marked "ran" where it was also observed at runtime |
| **Inferred** | Follows from the code plus something not exercised, such as Stripe's live API |
| **Unknown** | Cannot be determined from the repository |

Statements are confirmed unless labelled otherwise.

**How it was run:** the real Express app was started outside the repository with an in-memory stand-in for the MongoDB collections, and with Stripe and email stubbed. No real database, `config.env` value or external service was used. The stand-in does not reproduce projections, real index building or natural document order.

**Tests:** the repository has **no automated tests**, test script or test framework. Every rule below is therefore untested, and there was nothing to compare the implementation with.

## Changes made after the first analysis

The critical defects were fixed; see [the status list](open-questions.md#status). After the fixes, the app was run the same way with 133 checks covering all 63 routes. The new unique review index was checked only in the schema, because the stand-in does not build indexes.

## Request pipeline

[server.js](../server.js): CORS (all origins) → compression → Stripe webhook (raw body) → JSON parser (20 KB) → `$` sanitizer → static uploads → limiter on `/auth/verifyResetCode` and `/auth/resetPassword` → routes → 400 for unknown routes → error handler.

Protected routes then run `protect` (who are you) → `allowedTo` (role) → upload and resize → validator → service.

## Permission matrix

| Capability | Public | user | manager | admin |
|---|:-:|:-:|:-:|:-:|
| Browse catalog and reviews | ✓ | ✓ | ✓ | ✓ |
| Own profile and password | | ✓ | ✓ | ✓ |
| Cart, wishlist, addresses | | ✓ | | |
| Place orders, open one order | | ✓ | | |
| List orders | | own | all | all |
| Mark orders paid or delivered | | | ✓ | ✓ |
| Create and edit catalog | | | ✓ | ✓ |
| Delete catalog items | | | | ✓ |
| Coupons, including delete | | | ✓ | ✓ |
| Create and edit reviews | | own | | |
| Delete reviews | | own | any | any |
| Manage users | | | | ✓ |

Staff cannot shop: these routes accept only `user`.

## Ownership checks

| Resource | Enforcement | Verdict |
|---|---|---|
| Profile, wishlist, addresses | Always uses `req.user._id` | **Enforced** |
| Cart read, edit, coupon | Filters by `user: req.user._id` | **Enforced** |
| Cart when ordering or checking out | Filters by cart id and user | **Enforced** |
| Order list | Owner filter that the query string cannot replace | **Enforced** |
| Single order | Filters by order id and user | **Enforced** |
| Review update | Validator compares owner ([reviewValidator.js:45](../utils/validators/reviewValidator.js#L45)) | **Enforced** |
| Review delete | Validator compares owner ([L69](../utils/validators/reviewValidator.js#L69)) | **Enforced** |
| Review create | Always uses `req.user._id` | **Enforced** |

---

## Authentication

### Sign up
- **Endpoint / role:** `POST /auth/signup`, public
- **Preconditions:** email not registered
- **Validation:** name at least 2, valid email, password at least 6 and equal to `passwordConfirm` ([authValiator.js:7-43](../utils/validators/authValiator.js#L7-L43))
- **Rules:** the password is hashed; the role is always `user`; the user is logged in immediately, with no email verification
- **Database:** `User` find by email, then create
- **Success:** 201 with user and token
- **Failures:** 400 validation or duplicate email; 500 for a duplicate email in a race (unique index)
- **Models:** User · **Source:** [authService.js:13-23](../services/authService.js#L13-L23)

### Log in
- **Endpoint / role:** `POST /auth/login`, public
- **Preconditions:** account exists; `active` is not checked (OQ-19)
- **Validation:** valid email, password at least 6
- **Rules:** the same message is used for an unknown email and a wrong password; no lockout or rate limit
- **Database:** `User` find by email
- **Success:** 200 with user and token
- **Failures:** 400; 401
- **Models:** User · **Source:** [authService.js:28-38](../services/authService.js#L28-L38)

### Reset a forgotten password
- **Endpoints / role:** `POST /auth/forgotPassword` → `POST /auth/verifyResetCode` → `PUT /auth/resetPassword`, public
- **Preconditions:** each step depends on the previous one
- **Validation:** none at request level; the schema enforces the 6-character minimum
- **Rules:** a 6-digit code is stored hashed and valid for 10 minutes; if the email fails, the code is cleared; verification needs both email and code; the reset requires `passwordResetVerified` and an unexpired code; success clears all reset fields, ends older sessions and logs the user in
- **Database:** `User` find and save in each step
- **Success:** 200 each; the last returns a token
- **Failures:** 404 unknown email or bad code; 400 not verified; 429 over 30 per hour per email (last two steps); 500 email failure, short password or non-string code
- **Models:** User · **Source:** [authService.js:103-205](../services/authService.js#L103-L205)

### Change password
- **Endpoints / role:** `PUT /users/changeMyPassword` (any logged-in role); `PUT /users/changePassword/:id` (admin)
- **Preconditions:** the account's *current* password is known, even for an admin (OQ-27)
- **Validation:** new password at least 6 and confirmed ([userValidator.js:85-160](../utils/validators/userValidator.js#L85-L160))
- **Rules:** sets `passwordChangedAt`, so earlier tokens are rejected ([authService.js:69-82](../services/authService.js#L69-L82)); a new token is returned only for the user's own change
- **Database:** `User` find, then update
- **Success:** 200 · **Failures:** 400; 401/403
- **Models:** User · **Source:** [userService.js:66-111](../services/userService.js#L66-L111)

## Accounts

### Update own profile
- **Endpoint / role:** `PUT /users/updateMe`, any logged-in role
- **Validation:** optional fields; email must be unused; phone must be Egyptian or Saudi
- **Rules:** only `name`, `email` and `phone` are written, so role and password cannot be changed here
- **Database:** `User` update · **Success:** 200 · **Failures:** 400
- **Models:** User · **Source:** [userService.js:116-123](../services/userService.js#L116-L123)

### Deactivate own account
- **Endpoint / role:** `DELETE /users/deleteMe`, any logged-in role
- **Rules:** sets `active: false`. **Nothing enforces it**: login and the existing token still work (OQ-19, ran)
- **Database:** `User` update · **Success:** 204
- **Models:** User · **Source:** [userService.js:128-131](../services/userService.js#L128-L131)

### Manage users
- **Endpoints / role:** `/users` CRUD, admin
- **Validation:** create requires name, email, password and phone; update requires an email and a phone
- **Rules:** admins can assign any role; nothing protects the last admin; update writes a fixed list of fields and never the password
- **Database:** `User` CRUD; image resized to 600×600
- **Success:** 200/201/204 · **Failures:** 400; 404; 500 invalid role on create. An invalid role on update is **stored**, because update validators do not run (inferred)
- **Models:** User · **Source:** [user.route.js:39-54](../routes/user.route.js#L39-L54), [userService.js:47-64](../services/userService.js#L47-L64)

### Wishlist and addresses
- **Endpoints / role:** `/wishlist`, `/addresses`, role `user`
- **Validation:** the product must exist; the address alias must be unique for the user, with details and an EG/SA phone
- **Rules:** adding a wishlist product twice has no effect; removing something absent still succeeds; addresses cannot be edited and are not used by orders (OQ-30)
- **Database:** `User` update with `$addToSet` or `$pull`
- **Success:** 200 · **Failures:** 400; 500 malformed id on delete
- **Models:** User, Product · **Source:** [wishListService.js](../services/wishListService.js), [addressService.js](../services/addressService.js)

## Catalog

### Create and update catalog items
- **Endpoints / role:** `POST` and `PUT` on `/categories`, `/subcategories`, `/brands`, `/products`; admin or manager
- **Preconditions:** for product creation, the category exists and the subcategories belong to it
- **Validation:** detailed on create, minimal on update; see [api.md](api.md)
- **Rules:**
  - Names are unique per collection; subcategory names are unique across *all* categories
  - The slug is regenerated when the name or title changes
  - `priceAfterDiscount` must be below `price`, on create only ([productValidator.js:38-50](../utils/validators/productValidator.js#L38-L50))
  - Images become JPEG: 600×600, or 2000×1333 for products
- **Database:** insert; or `findOneAndUpdate` with schema validation, followed by `save()`
- **Success:** 201 / 200
- **Failures:** 400; 404; 500 duplicates and schema errors
- **Models:** Category, subCategory, Brand, Product · **Source:** [handlersFactory.js:18-39](../services/handlersFactory.js#L18-L39)

### Delete catalog items
- **Endpoints / role:** `DELETE /<collection>/:id`, admin
- **Validation:** well-formed id
- **Rules:** deletes by id. No check for dependent records (OQ-25)
- **Database:** `findByIdAndDelete`
- **Success:** 204 · **Failures:** 400; 404
- **Source:** [handlersFactory.js:5-16](../services/handlersFactory.js#L5-L16)

### Browse and search
- **Endpoints / role:** all catalog `GET`s, public
- **Rules:** paging, sorting, field selection, keyword and field filters (OQ-29); out-of-stock products are not hidden
- **Database:** count plus find · **Success:** 200 · **Failures:** 400; 404; 500 wrongly typed filter
- **Source:** [handlersFactory.js:41-82](../services/handlersFactory.js#L41-L82), [apiFeatures.js](../utils/apiFeatures.js)

## Reviews

- **Endpoints / roles:** create and update: `user`; delete: owner, manager or admin; read: public
- **Preconditions:** the caller has not already reviewed the product. No purchase is required and the product need not exist (OQ-09)
- **Validation:** rating 1–5
- **Rules:** one review per user and product, enforced by a validator and a unique index; after a save or delete, the product's average and count are recalculated ([reviewModel.js:40-77](../model/reviewModel.js#L40-L77)), and both become 0 when none remain
- **Database:** `Review` write, aggregation, `Product` update
- **Success:** 201 / 200 / 204
- **Failures:** 400 for duplicates, missing reviews *and* lack of ownership, and out-of-range ratings
- **Models:** Review, Product, User · **Source:** [reviewService.js](../services/reviewService.js), [reviewValidator.js](../utils/validators/reviewValidator.js)

## Cart and coupons

### Add to cart
- **Endpoint / role:** `POST /cart`, `user`
- **Preconditions:** product exists (not validated: 500 otherwise)
- **Validation:** `productId` is an id; `color` non-empty if sent
- **Rules:** creates the cart if needed; the same product and color adds 1, otherwise a new line; `quantity` is ignored (OQ-16); the price is copied from `product.price`, not `priceAfterDiscount` (OQ-15); any coupon is removed; stock is not checked (OQ-13)
- **Database:** `Product` find, `Cart` find, then create or save
- **Success:** 200 · **Failures:** 400; 500
- **Models:** Cart, Product · **Source:** [cartService.js:20-61](../services/cartService.js#L20-L61)

### Change, remove or clear
- **Endpoints / role:** `PUT /cart/:itemId`, `DELETE /cart/:itemId`, `DELETE /cart`; `user`
- **Validation:** item id format on delete only; the quantity validator is not mounted
- **Rules:** totals are recalculated and any coupon removed; quantity must be at least 1 (schema), and decimals are accepted; removing the last item leaves an empty cart that can still be ordered for 0 (ran)
- **Database:** `Cart` update, save or delete
- **Success:** 200 / 204 · **Failures:** 404 missing cart or item on update; 500 invalid quantity, or removing an item with no cart
- **Models:** Cart · **Source:** [cartService.js:83-144](../services/cartService.js#L83-L144)

### Apply a coupon
- **Endpoint / role:** `PUT /cart/applyCoupon`, `user`
- **Preconditions:** a cart; an unexpired coupon
- **Validation:** none at request level
- **Rules:** `total − total × discount / 100`, to 2 decimals; a new coupon replaces the previous one, always computed from the full total; the name is case-insensitive; no usage limits (OQ-14)
- **Database:** `Coupon` find, `Cart` find and save
- **Success:** 200 · **Failures:** 400 invalid or expired; 500 no cart
- **Models:** Coupon, Cart · **Source:** [cartService.js:149-179](../services/cartService.js#L149-L179)

### Manage coupons
- **Endpoints / role:** `/coupons` CRUD, admin or manager
- **Validation:** schema only on create, because the validator is not mounted; none on update beyond the id
- **Rules:** unique uppercase name; the discount must be 0–100
- **Database:** `Coupon` CRUD · **Success:** 200/201/204 · **Failures:** 500 for missing fields an out-of-range discount or a duplicate name
- **Models:** Coupon · **Source:** [coupon.route.js](../routes/coupon.route.js), [couponModel.js](../model/couponModel.js)

## Orders

### Cash order
- **Endpoint / role:** `POST /orders/:cartId`, `user`
- **Preconditions:** the cart exists and belongs to the caller; contents, stock (OQ-13) and address (OQ-30) are not checked
- **Validation:** none
- **Rules:** total is the discounted total if a coupon is applied, otherwise the cart total; tax and shipping are fixed at 0; the order starts unpaid and undelivered
- **Database:** `Cart` find → `Order` create → `Product` bulk update (`quantity` down, `sold` up) → `Cart` delete. No transaction (OQ-17)
- **Success:** 200 with the order
- **Failures:** 404 for a missing cart; 500 for a malformed id or missing body
- **Models:** Order, Cart, Product · **Source:** [orderService.js:13-58](../services/orderService.js#L13-L58)

### Card order
- **Endpoints / role:** `GET /orders/checkout-session/:cartId` (`user`), then `POST /webhook-checkout` (Stripe)
- **Preconditions:** the cart exists and belongs to the caller; the webhook signature is valid
- **Validation:** none for the address
- **Rules:** one Stripe line item for the whole total, in EGP; the cart id and address travel in the session; `checkout.session.completed` creates a paid `card` order for the cart's owner, from its contents at that moment; if the cart is gone the event is ignored
- **Database:** `Cart` find; later `Cart` find, then the same writes as a cash order
- **Success:** 200 with the session; 200 to Stripe after the order is saved
- **Failures:** 404 missing cart; 500 without a body; 400 bad signature
- **Models:** Order, Cart, Product · **Source:** [orderService.js:138-243](../services/orderService.js#L138-L243)

### View orders
- **Endpoints / role:** `GET /orders` (all roles), `GET /orders/:id` (`user` only)
- **Rules:** customers see only their own and staff see all; staff get 403 on a single order (OQ-23)
- **Database:** `Order` find, with user and product populated
- **Success:** 200 · **Failures:** 404; 500 malformed id
- **Models:** Order, User, Product · **Source:** [orderService.js:60-75](../services/orderService.js#L60-L75)

### Mark paid or delivered
- **Endpoints / role:** `PUT /orders/:id/pay`, `PUT /orders/:id/deliver`; admin or manager
- **Preconditions:** only that the order exists; delivery does not require payment (OQ-24)
- **Validation:** none · **Rules:** sets the flag and the current time; repeating overwrites the time; irreversible
- **Database:** `Order` find and save
- **Success:** 200 · **Failures:** 404; 500 malformed id
- **Models:** Order · **Source:** [orderService.js:92-133](../services/orderService.js#L92-L133)

---

## Where the layers disagree

| Rule | Validator | Service | Database / schema |
|---|---|---|---|
| Coupon fields | Written, **not mounted** | none | required and unique name |
| Cart quantity on update | Written, **not mounted**, and has no rule | used as sent | min 1 |
| Cart quantity on add | Integer ≥ 1 | **ignored** | min 1 |
| Product description | Max 2000 | none | min 20, no max |
| Product price | Numeric | none | max 100000, no min |
| Name lengths on update | none | none | Checked (returns 500) |
| Discount below price | Create only | none | none |
| One cart per user | none | By convention | **no index** |
| Rating with no reviews | 1–5 | writes **0** | min 1, default 1 |
| Email on admin update | Required | optional | unique |

## Suggested first tests

With no tests at all, these protect the most important rules: delete by id; signup role; order and cart ownership; card order buyer; duplicate webhook; coupon totals at 0%, 100% and above; stock changes; invalid updates not stopping the server; image URL unchanged after an update.
