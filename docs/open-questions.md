# Open Questions, Inconsistencies and Defects

Each item states the behaviour found and the decision needed. Items marked **✅ Fixed** have been corrected in the code; the others are unchanged.

**Evidence:** **Ran** = observed by running the app; **Read** = follows directly from the source; **Inferred** = depends on something not exercised (such as the live Stripe API). See [how the app was run](business-logic.md#evidence-and-limits).

## Status

**Fixed:** OQ-01 to OQ-10, OQ-12, OQ-13, OQ-15, OQ-18, OQ-21, OQ-22. **Partly fixed:** OQ-14, OQ-16, OQ-17, OQ-29.

**Decide before frontend work:**

| ID | Decision |
|---|---|
| [OQ-11](#oq-11) | How a browser starts card checkout |
| [OQ-16](#oq-16) | Whether add-to-cart honours `quantity` |
| [OQ-31](#oq-31) | Where Stripe returns the customer |

## Critical

### OQ-01
**✅ Fixed.** The text below describes the original behaviour.

**Deletes ignore the id.** `deleteOne` calls `Model.findOneAndDelete(id)` with a string ([handlersFactory.js:8](../services/handlersFactory.js#L8)). Mongoose ignores it and sends the filter `{}`, so MongoDB deletes the first document it finds. Deleting the third category removed the first; deleting a nonexistent id also removed one and returned 204. Deleting the last user removed the admin.

Affects `DELETE` on categories, subcategories, brands, products, coupons, reviews and users. A customer deleting their own review passes the ownership check and then deletes someone else's.

**Decision:** confirm the intent is "delete by id, 404 if missing". Until fixed, do not call these endpoints against real data.

### OQ-02
**✅ Fixed.** Signup always creates a `user`. An existing admin can create other roles; the first admin must be set in the database. The text below describes the original behaviour.

**Self-assigned roles.** Signup stores `role` from the request body ([authService.js:19](../services/authService.js#L19)) with no validator on it. `{"role":"admin"}` creates an admin.

**Decision:** should public signup always create `user`? How is the first admin created?

### OQ-03
**✅ Fixed.** The text below describes the original behaviour.

**Orders are readable by any customer.**
- `GET /orders/:id` has no ownership check ([order.route.js:33](../routes/order.route.js#L33), [orderService.js:77](../services/orderService.js#L77)).
- `GET /orders` adds an owner filter ([orderService.js:62-67](../services/orderService.js#L62-L67)), but the query string is merged afterwards ([apiFeatures.js:17](../utils/apiFeatures.js#L17)), so `?user=<otherId>` replaces it.

Exposed data includes the buyer's name, email, phone and shipping address.

**Decision:** confirm customers may see only their own orders.

### OQ-04
**✅ Fixed.** The text below describes the original behaviour.

**No cart ownership check.** Cash order and checkout load the cart by id only ([orderService.js:20](../services/orderService.js#L20), [L146](../services/orderService.js#L146)). A second user successfully ordered the first user's cart, which was then deleted.

**Decision:** confirm a cart may be ordered only by its owner.

### OQ-05
**✅ Fixed.** Sensitive fields are removed from every JSON response. The text below describes the original behaviour.

**Sensitive fields in responses.** Signup, login, `getMe`, `updateMe`, `changeMyPassword` and all admin user endpoints return the whole user document, including the bcrypt `password` and, during a reset, `passwordResetCode` (the SHA-256 of a 6-digit code, which is trivially reversible). See [authService.js:22](../services/authService.js#L22), [L37](../services/authService.js#L37), [userService.js:110](../services/userService.js#L110).

**Decision:** agree on the public user shape. The frontend must not store these objects as they are.

### OQ-06
**✅ Fixed.** The order belongs to the cart's owner. The text below describes the original behaviour.

**Card orders go to the wrong user.** The webhook looks the buyer up with `User.findOne(session.customer_details.customer_email)` ([orderService.js:193](../services/orderService.js#L193)). Stripe's field is `customer_details.email`, so the value is `undefined` and `findOne` returns the first user in the collection. In the run, u1's purchase was recorded for another account. Even with the right field, a string is not a valid filter.

**Decision:** which identity is authoritative: the cart's owner, or the email entered at Stripe?

### OQ-07
**✅ Fixed.** Both promises are awaited, and updates are validated before writing. A repeated webhook is ignored. The text below describes the original behaviour.

**Unhandled rejections stop the process.** [server.js:97-103](../server.js#L97-L103) exits on any unhandled rejection, and two code paths do not await their promises:
- `document.save()` in every generic update ([handlersFactory.js:31](../services/handlersFactory.js#L31)). Observed triggers: a customer setting their review's rating to `10`; a manager or admin renaming a category to `a`; updating a product whose last review was deleted (`ratingsAverage` is then 0, below the minimum of 1).
- `createCardOrder(...)` in the webhook ([orderService.js:242](../services/orderService.js#L242)). Observed trigger: the same Stripe event delivered twice, because the cart no longer exists.

The invalid value has already been stored by then.

**Decision:** none on business rules; needs a fix. Any logged-in customer can trigger it.

### OQ-08
**✅ Fixed.** New updates keep the filename. **Records damaged earlier are not repaired** and need their image uploaded again. The text below describes the original behaviour.

**Image URLs are corrupted by updates.** A load hook turns the filename into a full URL, and the `save()` after an update writes that URL back ([categoryModel.js:32-40](../model/categoryModel.js#L32-L40), [handlersFactory.js:31](../services/handlersFactory.js#L31)). The next read returns `http://base/categories/http://base/categories/a.jpeg`. This happens on **any** category, brand or product update, even a rename, and gets longer each time.

**Decision:** needs a fix, plus a check for already damaged records.

### OQ-09
**✅ Fixed.** The author is always the logged-in user, `user` and `product` cannot be changed, and a unique index allows one review per user and product. If the database already holds duplicates, the index cannot be built until they are removed. **Still open:** the purchase decision, and the product's existence is not checked. The text below describes the original behaviour.

**Reviews can be forged.**
- `user` in the body is used when present ([reviewService.js:27](../services/reviewService.js#L27)), so a customer can post as someone else.
- The one-review check looks up the *caller* ([reviewValidator.js:19-22](../utils/validators/reviewValidator.js#L19-L22)), so forged reviews can be repeated without limit. No unique index backs the rule.
- `PUT /reviews/:id` accepts `user` and `product`, so a review can be reassigned. The old product's average is not recalculated.
- The product need not exist, and no purchase is required.

**Decision:** must a customer have bought (or received) a product to review it?

### OQ-10
**✅ Fixed.** Verification now needs `email` and `code`, is limited to 30 requests per email per hour (shared with `/resetPassword`), the 10-minute expiry also covers the last step, and a reset ends older sessions. **Still open:** `forgotPassword` reveals whether an email is registered. The text below describes the original behaviour.

**Password reset gaps** ([authService.js:103-205](../services/authService.js#L103-L205)).
- Verification finds a user by code alone, not email, and has no attempt limit; the limiter covers only `/resetPassword` ([server.js:75](../server.js#L75)).
- Once verified, `/resetPassword` needs only the email. The 10-minute expiry is not rechecked, so the verified state lasts until used or until a new code is requested.
- Existing tokens keep working after a reset because `passwordChangedAt` is not set.
- `forgotPassword` reveals whether an email is registered (404).

**Decision:** desired attempt limit, verified-state lifetime, and whether a reset logs out other sessions.

## High: money, stock and usability

### OQ-11
**Checkout is a GET that reads a body.** `GET /orders/checkout-session/:id` reads `req.body.shippingAddress` ([orderService.js:180](../services/orderService.js#L180)). Without a body it returns 500 (ran). Browsers' `fetch` and XHR do not send bodies with GET, so a web frontend cannot use it (inferred from web standards).

**Decision:** change to `POST`? Where should the address come from?

### OQ-12
**✅ Fixed.** Images are optional on update. On create, only the product cover is required. The text below describes the original behaviour.

**Image uploads are mandatory in unexpected ways.**
- Product create and update call `next()` only inside the `images` branch ([producService.js:27-42](../services/producService.js#L27-L42)). A multipart request without `images` never gets a response. A JSON request returns 500.
- Brand create and update always read `req.file.buffer` ([brandService.js:15](../services/brandService.js#L15)): 500 without an image, even for a rename.
- Categories and users handle a missing image correctly.

**Decision:** which images are optional on create and on update?

### OQ-13
**✅ Fixed.** Adding to the cart, changing a quantity, ordering and starting checkout are refused when stock is too low; there are no backorders. **Still possible:** two clients ordering the last item at the same moment, because the check and the stock change are separate steps, and stock is not reserved during card payment. The text below describes the original behaviour.

**Stock is never checked.** Neither the cart nor an order compares quantity with stock. Ordering 1,000 units of a product with 5 left it at −995.

**Decision:** reject at add-to-cart, at order, or both? Are backorders allowed? Is stock reserved during card payment?

### OQ-14
**Partly fixed.** `discount` must be 0–100, 100% gives a total of 0, and the create validator is mounted. The rest is still open.

**Coupon rules are incomplete.**
- `createCouponValidator` exists but is not mounted ([coupon.route.js:21](../routes/coupon.route.js#L21)); bad input returns 500 from the schema.
- `discount` has no range. 150% produced an order total of −50.
- 100% makes the total `0`, which is falsy, so the customer is charged **full price** ([orderService.js:30-30](../services/orderService.js#L30-L30)).
- Expiry is checked only when applying. No usage limit, minimum spend or per-user rule exists, and the order does not record the coupon.
- Any cart change silently removes the discount ([cartService.js:14](../services/cartService.js#L14)).

**Decision:** allowed range, limits, behaviour at expiry, and whether the discount should survive cart edits.

### OQ-15
**✅ Fixed.** The cart charges `priceAfterDiscount` when it is set and above 0, and a product edit cannot make it equal to or higher than `price`. **Still true:** a cart line keeps the price it had when first added, including carts created before this fix. The text below describes the original behaviour.

**Product discounts are not charged.** The cart uses `product.price`, never `priceAfterDiscount` ([cartService.js:40](../services/cartService.js#L40), [L55](../services/cartService.js#L55)). Prices are also frozen at the time of adding.

**Decision:** is `priceAfterDiscount` the selling price? Should cart prices refresh?

### OQ-16
**Partly fixed.** Changing a quantity now accepts only whole numbers of 1 or more. The rest is still open.

**Cart quantity handling.**
- `POST /cart` validates `quantity` but ignores it; each call adds 1.
- `updateSpecificItemValidator` is not mounted ([cart.route.js:31](../routes/cart.route.js#L31)). Missing, `0` or text values return 500; `2.5` is accepted.
- `color` is not checked against `product.colors`.

**Decision:** should add-to-cart honour `quantity`?

### OQ-17
**Partly fixed.** A repeated webhook no longer creates a second order or stops the server. The rest is still open.

**Orders are not atomic or idempotent.** Creating the order, changing stock and deleting the cart are three separate writes with no transaction. For cards, the items are read when the webhook arrives but the amount comes from the session, so a cart edited in between yields an order whose items do not match the payment. If the cart is gone, a paid order is never recorded.

**Decision:** should the cart be locked or copied when checkout starts?

### OQ-18
**✅ Fixed.** Amounts are rounded to an integer. The text below describes the original behaviour.

**Fractional Stripe amounts.** `totalOrderPrice * 100` is not rounded ([orderService.js:168](../services/orderService.js#L168)); 19.99 produced `1998.9999999999998`. Stripe expects an integer in the smallest currency unit, so some prices would probably be rejected (inferred). Currency is fixed to `egp`.

### OQ-19
**`deleteMe` does nothing useful.** It sets `active: false`, but neither login nor `protect` reads the field. The account and its token keep working.

**Decision:** block login? Allow reactivation? Do admins see inactive users?

### OQ-20
**Passwords containing `$` are altered.** The sanitizer removes `$` from JSON values ([server.js:53](../server.js#L53)); `pa$$word` is stored as `paword`. Login is consistent for JSON, but multipart bodies are not sanitized, so a user created by an admin through a multipart form with such a password **cannot log in**. Names and other text lose `$` too.

### OQ-21
**✅ Fixed.** Users can resend their own email. The text below describes the original behaviour.

**Profile updates reject the user's own email.** The uniqueness check does not exclude the current user ([userValidator.js:175-181](../utils/validators/userValidator.js#L175-L181), [L70-76](../utils/validators/userValidator.js#L70-L76)).
- `updateMe`: send `email` only when it changed.
- Admin `PUT /users/:id`: `email` is required *and* must be unused, so an admin **cannot edit a user without changing their email**.

### OQ-22
**✅ Fixed.** Invalid data and malformed ids return 400, duplicates 409 (or 400 when a validator finds them first), and missing records 404. A repeated `sort` parameter still returns 500. The text below describes the original behaviour.

**Client mistakes return 500.** Observed: duplicate category, brand or coupon name; invalid role; malformed id on orders and addresses; missing cart on order; nonexistent product added to cart; coupon applied with no cart; missing body; short product description; short reset password; too many or misnamed images. For the missing cart, the 404 is passed to the wrong function: `next(new AppError("..."), 404)` ([orderService.js:25](../services/orderService.js#L25), [L151](../services/orderService.js#L151)).

**Decision:** agree on one error format and on 400/404/409 mappings.

### OQ-23
**Staff cannot open a single order.** `GET /orders/:id` allows only `user` ([order.route.js:33](../routes/order.route.js#L33)), while the code comment says "User-Manger-Admin" ([orderService.js:76](../services/orderService.js#L76)). Staff can list all orders.

### OQ-24
**Order lifecycle.** An unpaid order can be delivered, a paid one paid again (overwriting `paidAt`), and nothing can be cancelled, refunded or reversed.

**Decision:** required states and allowed transitions.

## Medium: clarifications

### OQ-25
**References are not protected.** Subcategories can be created under a missing category, and products with a missing brand. Deleting a category, product or user leaves related records behind. Moving a product to another category does not recheck its subcategories.

**Decision:** block, cascade or keep on delete?

### OQ-26
**Rating of unrated products.** New products show `ratingsAverage: 1`; products whose reviews were all deleted show `0`. The frontend should rely on `ratingsQuantity`. `sold`, `ratingsAverage` and `ratingsQuantity` can also be set by staff.

### OQ-27
**Admin password change needs the user's current password** ([userValidator.js:98-104](../utils/validators/userValidator.js#L98-L104)), so an admin cannot help a user who forgot it. Is that intended?

### OQ-28
**Rate limiting.** The code allows 30 requests per IP per **hour**, on `/resetPassword` only. The comment says 100 per 15 minutes, and the message mentions account creation and 15 minutes ([server.js:64-75](../server.js#L64-L75)). Login has no limit.

### OQ-29
**Partly fixed.** Page counts now follow the filters, search and ownership. The rest is still open.

**List endpoints.** `numberOfPages` and `next` count the whole collection, ignoring filters, search and ownership ([handlersFactory.js:68](../services/handlersFactory.js#L68)). `keyword` searches `name` except on products, so it finds nothing for orders and reviews. Unknown filters return an empty list; negative limits are accepted.

### OQ-30
**Addresses.** Saved addresses are not linked to orders; `shippingAddress` is unvalidated free input and may be missing. Addresses cannot be edited. Phone numbers must be Egyptian or Saudi.

**Decision:** is a shipping address mandatory? Are only these two countries served?

### OQ-31
**Stripe return URLs** are `/orders` and `/cart` on the **API** host ([orderService.js:175-176](../services/orderService.js#L175-L176)), where they produce a JSON 400. The frontend's URLs are needed.

### OQ-32
**Manager scope.** Managers can create and edit catalog items and fully manage coupons, including delete, but cannot delete catalog items or manage users. Is the coupon exception intended?

### OQ-33
**Documentation gaps.** The README promises order confirmation emails, but the only email sent is the password reset code. Several route comments name wrong paths (`/orders/:id/delivered`, `/users/updatePassword`). `hpp`, `next` and `@stripe/stripe-js` are installed but never imported.

## Unknown from the source

- The production values of `JWT_EXPIRES_IN`, `BASE_URL` and `NODE_ENV`. `config.env` values were deliberately not read.
- Whether the production database has all unique indexes, or already holds damaged image URLs, negative stock or misassigned card orders.
- Real responses from Stripe and the email provider.
- Whether tax and shipping (both fixed at 0) are placeholders.
