# Domain Model

Describes the entities as implemented. Storage is MongoDB through Mongoose 9; there is no Prisma schema and there are no SQL constraints or migrations.

Related: [business-logic.md](business-logic.md) · [api.md](api.md) · [business-flows.md](business-flows.md) · [open-questions.md](open-questions.md)

## How constraints actually work here

| Mechanism | Enforced by | When it runs | When it does **not** run |
|---|---|---|---|
| Unique index | MongoDB | Every write | If the index was never built (it relies on Mongoose's default `autoIndex`; nothing in the repo builds indexes explicitly) |
| `required`, `min`, `max`, `enum`, length | Mongoose only | `create()` and `save()` | `findOneAndUpdate` / `findByIdAndUpdate`, except in the generic update, which passes `runValidators` |
| `ref` | Nothing | Only used for `populate` | Always: a reference can point to a missing document |
| Request validators | express-validator | Only on routes that mount them | All validators in the repository are now mounted |

The only unique indexes are `User.email`, `Category.name`, `Brand.name`, `subCategory.name`, `Coupon.name` and the pair `Review.(user, product)`.

## Relationships

```mermaid
erDiagram
    USER ||--o{ ADDRESS : "embeds"
    USER }o--o{ PRODUCT : "wishList (ids)"
    USER ||--o{ CART : "one by convention"
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes
    CATEGORY ||--o{ SUBCATEGORY : contains
    CATEGORY ||--o{ PRODUCT : classifies
    SUBCATEGORY }o--o{ PRODUCT : tags
    BRAND |o--o{ PRODUCT : "optional"
    PRODUCT ||--o{ REVIEW : receives
    CART ||--|{ CART_ITEM : embeds
    ORDER ||--o{ ORDER_ITEM : embeds
    CART_ITEM }o--|| PRODUCT : references
    ORDER_ITEM }o--|| PRODUCT : references
```

`Coupon` has no relationship to a cart, order or user. Applying one only writes a discounted total on the cart, so an order keeps no record of which coupon was used.

## Entities

All entities also have `_id`, `createdAt` and `updatedAt`.

### User: [userModel.js](../model/userModel.js)

| Field | Type | Rules |
|---|---|---|
| `name` | String | required, trimmed |
| `slug` | String | lowercase; stored only by admin create and admin update |
| `email` | String | required, **unique**, lowercase |
| `phone`, `profileImg` | String | none; `profileImg` is a bare filename, not a URL |
| `password` | String | required, min 6, bcrypt-hashed (cost 12) in the `save` hook ([L74-79](../model/userModel.js#L74-L79)) |
| `passwordChangedAt` | Date | set by both change-password endpoints and by password reset |
| `role` | String | `user` (default), `manager`, `admin` |
| `passwordResetCode` | String | SHA-256 of the 6-digit code |
| `passwordReserExpires` | Date | spelled this way in the schema |
| `passwordResetVerified` | Boolean | gate for resetting the password |
| `active` | Boolean | default `true`; written by `deleteMe`, **never read** |
| `wishList` | Product ids | set semantics via `$addToSet` |
| `addresses` | embedded | `alias`, `details`, `phone`, `city`, `postalCode` |

### Category: [categoryModel.js](../model/categoryModel.js)
`name` (required, **unique**, 3–32), `slug`, `image` (optional).

### subCategory: [subCategoryModel.js](../model/subCategoryModel.js)
`name` (**unique across all categories**, 2–32, not `required` in the schema), `slug`, `category` (required reference).

### Brand: [brandModel.js](../model/brandModel.js)
`name` (required, **unique**, 2–32), `slug`, `image` (optional).

### Product: [productModel.js](../model/productModel.js)

| Field | Rules |
|---|---|
| `title` | required, 3–100, not unique |
| `slug` | required, lowercase, generated from `title` |
| `description` | required, min 20 (schema); max 2000 (create validator only) |
| `quantity` | required Number; **no minimum**, so it can go negative |
| `sold` | default 0; client-settable |
| `price` | required, max 100000, **no minimum** |
| `priceAfterDiscount` | optional; must be below `price` (request validators); the price clients pay |
| `colors` | array of strings |
| `imageCover` | required |
| `images` | array of strings |
| `category` | required reference |
| `subcategories` | references; must belong to `category` (create validator only) |
| `brand` | optional reference; existence not checked |
| `ratingsAverage` | default **1**, 1–5; derived from reviews but also client-settable |
| `ratingsQuantity` | default 0; same |

`reviews` is a virtual, filled only by `GET /products/:id`. Every `find*` populates `category.name`.

### Review: [reviewModel.js](../model/reviewModel.js)
`title` (optional), `rating` (required, 1–5), `user` (required reference), `product` (required reference). `user` and `product` cannot change after creation, and the pair is **unique**.

### Coupon: [couponModel.js](../model/couponModel.js)
`name` (required, **unique**, uppercased), `expire` (required date), `discount` (required Number used as a percentage, 0–100).

### Cart: [cartModel.js](../model/cartModel.js)
`cartItems[]` (`product` required, `quantity` default 1 and min 1, `color`, `price` required and min 0), `totalCartPrice`, `totalPriceAfterDiscount`, `user`. `user` is neither required nor unique, so "one cart per user" is only a convention of the service code.

### Order: [orderModel.js](../model/orderModel.js)
`user` (required), `cartItems[]` (`product`, `quantity`, `color`, `price`), `taxPrice` (default 0), `shippingPrice` (default 0), `shippingAddress` (`details`, `phone`, `city`, `postalCode`), `totalOrderPrice`, `paymentMethodType` (`cash` default, or `card`), `isPaid`, `paidAt`, `isDelivered`, `deliverAt`.

Every `find*` populates `user` (name, profileImg, email, phone) and `cartItems.product` (title, imageCover, price). The product shown is therefore the **current** product, while `cartItems.price` is the price at purchase.

## Domain concepts

| Concept | Meaning in this code |
|---|---|
| Item identity in a cart | product id **and** color; the same product in two colors is two lines |
| Price snapshot | `cartItems.price` copies the sale price, or `price` if there is none, when the line is first added and is never refreshed |
| Payable total | `totalPriceAfterDiscount` if set, otherwise `totalCartPrice` |
| Order state | Two independent booleans, `isPaid` and `isDelivered`; no status field, cancellation or refund |
| Rating aggregate | Recalculated after a review is saved or deleted; set to `0` when no reviews remain |
| Image URLs | `post("init")` and `post("save")` hooks prepend `BASE_URL` for responses; only the filename is stored |
| Soft delete | `active: false`, which currently has no effect |
| Hard delete | Used everywhere else, with no cascade to related documents |

## State changes for an order

```mermaid
stateDiagram-v2
    [*] --> Unpaid_Undelivered: cash order
    [*] --> Paid_Undelivered: Stripe webhook
    Unpaid_Undelivered --> Paid_Undelivered: pay
    Unpaid_Undelivered --> Unpaid_Delivered: deliver
    Unpaid_Delivered --> Paid_Delivered: pay
    Paid_Undelivered --> Paid_Delivered: deliver
```

No transition is guarded or reversible. Repeating one overwrites `paidAt` or `deliverAt`.
