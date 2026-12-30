# API Contract (as implemented)

Describes current behaviour, including defects. `OQ-xx` refers to [open-questions.md](open-questions.md).

**Base path:** `/api/v1` ([routes/index.js](../routes/index.js)). The Stripe webhook is the only route outside it.

## Conventions

### Authentication
Send `Authorization: Bearer <token>`, using the token from signup, login, password change or password reset. The token carries `userId` and expires after `JWT_EXPIRES_IN`. There is no logout, refresh or cookie ([authService.js:41-85](../services/authService.js#L41-L85)).

| Failure | Status | Message |
|---|---|---|
| Header missing | 401 | `You are not logged in, Please login to get this route` |
| Invalid / expired token | 401 | `Invalid token, please login again` / `Expired token, please login again` |
| User no longer exists | 401 | `The user that belong to this token does not exist` |
| Password changed after the token was issued | 401 | `User recently change his password, please login again` |
| Wrong role | 403 | `You are not allowed to access this route` |

With `NODE_ENV=development`, errors also include `error` and `stack` ([errorMiddleware.js:68-72](../middlewares/errorMiddleware.js#L68-L72)).

These failures apply to every protected endpoint and are not repeated below.

### Roles
`user` (customer), `manager`, `admin`. **Public** means no token.

### Error formats
A client must handle all of these:

```jsonc
// 1. Request validation, always 400
{ "errors": [{ "type": "field", "value": "x", "msg": "Invalid email address", "path": "email", "location": "body" }] }

// 2. Application errors: "Fail" for 4xx, "Error" for 5xx
{ "status": "Fail", "message": "No document for this id: ..." }

// 3. Malformed JSON (400) or body over 20 KB (413): status is a number
{ "status": 413, "message": "request entity too large" }
```

4\. The rate limiter returns 429 as **plain text**.

Ownership failures on reviews use format 1 with status 400, not 403. Unknown routes return **400**, not 404 ([server.js:81-86](../server.js#L81-L86)). Invalid data returns 400 and a duplicate unique value 409, both in format 2 unless a request validator catches them first.

### Request bodies
JSON up to 20 KB. `$` is stripped from JSON and query values (OQ-20). Images use `multipart/form-data`, must have an `image/*` type (else 400 `Only images allowed`) and have no size limit configured.

A request without a body is treated as an empty object.

### List endpoints
All `GET` collections ([apiFeatures.js](../utils/apiFeatures.js)) accept:

| Parameter | Example | Default |
|---|---|---|
| `page`, `limit` | `?page=2&limit=20` | 1, 50 |
| `sort` | `?sort=price,-sold` | `-createdAt` |
| `fields` | `?fields=title,price` | all except `__v` |
| `keyword` | `?keyword=phone` | products: `title` and `description`; others: `name` |
| any field | `?price[gte]=50&brand=<id>` | operators `gt`, `gte`, `lt`, `lte` |

```json
{ "results": 2, "page": { "currentPage": 1, "limit": 50, "numberOfPages": 1, "next": 2, "prev": 1 }, "data": [] }
```

`next` and `prev` appear only when relevant. `numberOfPages` counts only the matching documents. A value of the wrong type (`?price=abc`) returns 400; a repeated `sort` returns 500.

### Common CRUD results

| Operation | Success | Errors |
|---|---|---|
| Get one | 200 `{ data }` | 400 malformed id, 404 `No document for this id: <id>` |
| Create | 201 `{ data }` | 400 validation or schema rule, 409 duplicate name |
| Update | 200 `{ data }` | 400, 404, 409 duplicate |
| Delete | 204, empty | 400 malformed id, 404 not found |

---

## Auth: `/auth`

Source: [auth.route.js](../routes/auth.route.js), [authValiator.js](../utils/validators/authValiator.js), [authService.js](../services/authService.js). All public.

| Method and path | Body | Success | Errors |
|---|---|---|---|
| `POST /signup` | `name` (min 2), `email` (unused), `password` (min 6), `passwordConfirm`. `role` is ignored | 201 `{ data: user, token }` | 400 |
| `POST /login` | `email`, `password` (min 6) | 200 `{ data: user, token }` | 400; 401 `Incorrect email or password` |
| `POST /forgotPassword` | `email` | 200 `{ status: "Success", message }` | 404 unknown email; 500 `There is an error in sending code` |
| `POST /verifyResetCode` | `email`, `code` | 200 `{ status: "Success" }` | 404 `Reset code invalid or expired`; 429 after 30 per hour |
| `PUT /resetPassword` | `email`, `newPassword` | 200 `{ token }` | 400 code not verified or expired; 404 unknown email; 429 after 30 per hour; 400 if shorter than 6 or missing |

The 30 requests per hour are counted per email and shared by the last two steps. User objects never include the password or reset fields.

## Users: `/users`

Source: [user.route.js](../routes/user.route.js), [userValidator.js](../utils/validators/userValidator.js), [userService.js](../services/userService.js).

### Own account: any logged-in role

| Method and path | Body | Success | Errors |
|---|---|---|---|
| `GET /getMe` | none | 200 `{ data: user }` | |
| `PUT /updateMe` | optional `name`, `email` (not used by someone else), `phone` (EG/SA) | 200 `{ data: user }` | 400 |
| `PUT /changeMyPassword` | `currentPassword`, `password` (min 6), `passwordConfirm` | 200 `{ data: user, token }`; older tokens stop working | 400 |
| `DELETE /deleteMe` | none | 204; no practical effect (OQ-19) | |

### Management: `admin` only

| Method and path | Body | Success |
|---|---|---|
| `GET /` | list parameters | 200 list |
| `GET /:id` | none | 200 |
| `POST /` | `name` (min 2), `email`, `password`, `passwordConfirm`, `phone` (**required**, EG/SA); optional `role`, `profileImg` (file or text) | 201 |
| `PUT /:id` | `email` (**required**, not used by someone else), `phone` (**required**); optional `name`, `role`, `profileImg` | 200 |
| `PUT /changePassword/:id` | `currentPassword` (the target user's), `password`, `passwordConfirm` | 200 `{ data }` |
| `DELETE /:id` | none | 204 |

`profileImg` is returned as a filename. The file is served at `<host>/users/<filename>`.

## Categories: `/categories`

Source: [category.route.js](../routes/category.route.js), [categoryValidator.js](../utils/validators/categoryValidator.js).

| Method and path | Role | Body |
|---|---|---|
| `GET /`, `GET /:id` | Public | none |
| `POST /` | admin, manager | `name` (3–32, unique), optional `image` file |
| `PUT /:id` | admin, manager | optional `name`, optional `image` |
| `DELETE /:id` | admin | none |

## Subcategories: `/subcategories`

Also available at `/categories/:categoryId/subcategories`, where `GET /` is limited to that category and `POST /` fills in `category` when omitted. Source: [subCategory.route.js](../routes/subCategory.route.js), [subCategoryValidator.js](../utils/validators/subCategoryValidator.js).

| Method and path | Role | Body |
|---|---|---|
| `GET /`, `GET /:id` | Public | none |
| `POST /` | admin, manager | `name` (2–32, unique), `category` (valid id; existence not checked) |
| `PUT /:id` | admin, manager | `name` (**required in practice**), optional `category` |
| `DELETE /:id` | admin | none |

## Brands: `/brands`

Source: [brand.route.js](../routes/brand.route.js), [brandValidator.js](../utils/validators/brandValidator.js).

| Method and path | Role | Body |
|---|---|---|
| `GET /`, `GET /:id` | Public | none |
| `POST /` | admin, manager | `name` (2–32, unique), optional `image` file |
| `PUT /:id` | admin, manager | optional `name`, optional `image` file |
| `DELETE /:id` | admin | none |

## Products: `/products`

Source: [product.route.js](../routes/product.route.js), [productValidator.js](../utils/validators/productValidator.js), [producService.js](../services/producService.js).

| Method and path | Role | Notes |
|---|---|---|
| `GET /` | Public | list; `category` is populated with its name |
| `GET /:id` | Public | also includes `reviews` |
| `POST /` | admin, manager | multipart, see below |
| `PUT /:id` | admin, manager | multipart or JSON; `price` and `priceAfterDiscount` are checked against each other. Send an empty `priceAfterDiscount` to remove it |
| `DELETE /:id` | admin | |

**Create fields**

| Field | Rule |
|---|---|
| `title` | required, 3–100 |
| `description` | required, 20–2000 |
| `quantity` | required, numeric; negative accepted |
| `price` | required, numeric, up to 100000; negative accepted |
| `priceAfterDiscount` | optional, below `price`; this is what clients pay |
| `category` | required, must exist |
| `subcategories` | optional array of ids that exist and belong to `category` |
| `brand` | optional id; existence not checked |
| `colors` | optional array |
| `imageCover` | required file |
| `images` | optional, up to 4 files |
| `sold`, `ratingsAverage`, `ratingsQuantity` | accepted if sent |

In multipart forms, a single array value must use bracket syntax (`subcategories[]=<id>`), otherwise it is rejected as text. Sending `images` replaces the whole gallery. `PUT` also accepts JSON when no image changes.

## Reviews: `/reviews`

Also available at `/products/:productId/reviews`, where `GET /` is limited to that product and `POST /` fills in `product` when omitted. Source: [review.route.js](../routes/review.route.js), [reviewValidator.js](../utils/validators/reviewValidator.js).

| Method and path | Role | Body | Specific errors |
|---|---|---|---|
| `GET /`, `GET /:id` | Public | none | |
| `POST /` | user | `rating` (1–5), `product`, optional `title`; `user` is ignored | 400 `You already created a review before` |
| `PUT /:id` | user (owner) | optional `title`, `rating` (1–5) | 400 not found, or `You are not allowed to perform this action` |
| `DELETE /:id` | user (owner), manager, admin | none | same as above for `user` |

## Wishlist: `/wishlist` (role `user`)

Source: [wishListService.js](../services/wishListService.js), [wishListValidator.js](../utils/validators/wishListValidator.js).

| Method and path | Body | Success |
|---|---|---|
| `GET /` | none | 200 `{ status, data: [product] }` |
| `POST /` | `productId` (must exist, else 400) | 200 `{ status, message, data: [productId] }`; repeating has no effect |
| `DELETE /:productId` | none | 200, same shape, even if absent; 400 malformed id |

## Addresses: `/addresses` (role `user`)

Source: [addressService.js](../services/addressService.js), [addressValidator.js](../utils/validators/addressValidator.js).

| Method and path | Body | Success |
|---|---|---|
| `GET /` | none | 200 `{ status, data: [address] }` |
| `POST /` | `alias` (min 2, unique per user), `details`, `phone` (EG/SA), optional `city`, `postalCode` | **200** `{ status, message, data: [address] }` |
| `DELETE /:addressId` | none | 200, even if absent; 400 malformed id |

There is no update endpoint.

## Cart: `/cart` (role `user`)

Source: [cart.route.js](../routes/cart.route.js), [cartService.js](../services/cartService.js).

| Method and path | Body | Success | Errors |
|---|---|---|---|
| `GET /` | none | 200 | 404 when no cart exists: treat as empty |
| `POST /` | `productId`, optional `color`; `quantity` is validated but ignored (OQ-16) | 200, always adds 1 | 400, also when stock is too low; 404 product missing |
| `PUT /:itemId` | `quantity` (whole number ≥ 1) | 200 | 400 invalid quantity or stock too low; 404 no cart or item |
| `DELETE /:itemId` | none | 200, even if absent | 400 malformed id; 404 no cart |
| `DELETE /` | none | 204 | |
| `PUT /applyCoupon` | `couponName` (case-insensitive) | 200 | 400 `Coupon is expired or invalid`; 404 no cart |

```json
{
  "status": "success",
  "numberOfCartItems": 1,
  "data": {
    "_id": "...", "user": "...",
    "cartItems": [{ "_id": "...", "product": "<product id>", "quantity": 2, "color": "red", "price": 100 }],
    "totalCartPrice": 200,
    "totalPriceAfterDiscount": 180
  }
}
```

`product` is only an id; fetch product details separately. `totalPriceAfterDiscount` exists only after a coupon is applied. `:itemId` is the cart line's `_id`, not the product id. `GET /` omits `status`.

## Coupons: `/coupons` (roles `admin`, `manager`)

Source: [coupon.route.js](../routes/coupon.route.js).

| Method and path | Body |
|---|---|
| `GET /`, `GET /:id` | none |
| `POST /` | `name` (unique), `expire` (date), `discount` (percent, 0–100). 400 for invalid or duplicate values |
| `PUT /:id` | any of the above |
| `DELETE /:id` | none |

## Orders: `/orders`

Source: [order.route.js](../routes/order.route.js), [orderService.js](../services/orderService.js).

| Method and path | Role | Body | Success | Errors |
|---|---|---|---|---|
| `POST /:cartId` | user | `{ shippingAddress: { details, phone, city, postalCode } }`, unvalidated | **200** `{ status, data: order }` | 400 stock too low or malformed id; 404 cart missing or not yours, or a product was deleted |
| `GET /checkout-session/:cartId` | user | same body, **on a GET** (OQ-11) | 200 `{ status, session }`; redirect to `session.url` | as above, or 500 for a Stripe error |
| `GET /` | user (own), manager, admin (all) | none | 200 list | |
| `GET /:id` | **user only** (OQ-23), own orders | none | 200 `{ data }` | 404; 400 malformed id |
| `PUT /:id/pay` | admin, manager | none | 200 `{ status, data }` | 404; 400 malformed id |
| `PUT /:id/deliver` | admin, manager | none | 200 `{ status, data }` | 404; 400 malformed id |

## Stripe webhook: `POST /webhook-checkout`

Called by Stripe, not by the frontend. Uses the raw body and the `stripe-signature` header ([server.js:34-38](../server.js#L34-L38), [orderService.js:224-246](../services/orderService.js#L224-L246)).

| Result | Status |
|---|---|
| Accepted (including ignored event types) | 200 `{ "received": true }`, sent after the order is saved. A repeated event is ignored |
| Bad signature | 400 `Bad Request` |
| Order could not be saved | 500, so Stripe retries |
| `STRIPE_WEBHOOK_SECRET` not configured | 500 (read from source) |

## Static files

Uploads are public at the server root: `/categories/<file>`, `/brands/<file>`, `/products/<file>`, `/users/<file>` ([server.js:56](../server.js#L56)). CORS allows every origin.
