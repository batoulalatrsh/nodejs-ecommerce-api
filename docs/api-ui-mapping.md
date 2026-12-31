# API-to-UI Mapping

What every page and component gets from the API, what it sends, and what the API cannot do. **Status: approved with the design on 2026-12-31.**

**The API decides what the store can do; the design decides how people experience it.** Where a nice idea and the API disagree, the API wins and the design offers something that works.

It covers the [feature scope](feature-scope.md) and [routes](information-architecture.md), using the [API contract](api.md). The look is in [design direction](design-direction.md).

**How it was checked.** Every endpoint, role, filter, sort, response field and form field below was compared with the source code. Every `GET` was also sent to the real code on a simulated database. A real MongoDB, Stripe and email were not tested.

---

## 1. Rules for every component

**Standard states.** The tables say "Standard" when these apply:

| State | What the person sees |
|---|---|
| Loading | Grey shapes in the final layout. A pressed button shows progress and cannot be pressed twice |
| Empty | The section is hidden |
| Error | A short message and "Try again". Typed text stays |
| 401 | The session is deleted; sign in, then return to the same page |
| 403 | "No permission", with a link to the person's own area |
| 404 or malformed id | "Item not found", with a link to its list |

**Other rules**
- Backend messages are English only, so the frontend shows its own text in both languages.
- Clients (`user`) can buy, save and review. Managers and admins cannot; they see the store without those buttons.
- Every button is a real API action, a link, or marked "frontend only".
- Nothing invented is shown: no placeholder ratings, sales, stock or countdowns.

### Values the frontend calculates

These are not API fields. Each comes from real fields.

| Value | Calculated from |
|---|---|
| Price the client pays | `priceAfterDiscount`, or `price` when it is missing, empty or 0 |
| Discount, such as "35% off" | `price` and `priceAfterDiscount`, rounded. Hidden when it rounds to 0 |
| Rating | `ratingsAverage` with one decimal, **only when `ratingsQuantity` is above 0**. A product without reviews has an average of 1 or 0 |
| Bars for 5 to 1 stars | `reviews` in `GET /products/:id`. A 4.5 counts as 4 |
| "Only 3 left" | `quantity` from 1 to 5 |
| "Out of stock" | `quantity` of 0 or less |
| "Best seller in Bags" | The first product of its category, sorted by `sold` |
| Cart count | The sum of every line's `quantity`. `numberOfCartItems` counts lines, not pieces |
| Coupon discount | `totalCartPrice` − `totalPriceAfterDiscount` |
| Order discount | The sum of the lines − `totalOrderPrice` |
| Number of results | `page.numberOfPages` of the same request with `limit=1` |

### Order status

The API has no status field, only `isDelivered` and `isPaid`.

| `isDelivered` | `isPaid` | Client sees | Staff see |
|---|---|---|---|
| false | false | Preparing, pay on delivery | To deliver, unpaid |
| true | false | Delivered, payment pending | Payment to collect |
| false | true | Preparing, paid | To deliver, paid |
| true | true | Delivered, paid | Complete |

---

## 2. How the API shaped the design

| What the API does | What the design does |
|---|---|
| A product holds only the **id** of its brand | Loads the brand list once and matches names |
| A cart holds only product **ids** | Loads the products in a second request, 20 at a time: 21 ids return 400 |
| Each "add to cart" adds exactly one, whatever `quantity` says | No quantity box before adding. After the first press it becomes "− 1 +" |
| Adding works without a colour | The page asks for a colour first when the product has any |
| The cart count and hearts need a client | Guests see neither a count nor filled hearts, and are sent to sign in |
| Any change to the cart removes the coupon | A note appears beside the coupon, and its field opens again |
| Price filter and price sort use the price **before** discount | They are called "Full price" |
| Several brands can be filtered together, but only **one** subcategory | Brands are tick boxes; subcategories are links |
| Search looks for the exact phrase in the title and description | The field says "Search products", and "No results" suggests fewer words |
| Search text such as `(` or `c++` returns 500 | The frontend escapes special characters before sending |
| A review has a rating and **one** short text | One text field and no review title. No photos or "verified purchase" |
| Anyone signed in as a client can review, without buying | "Write a review" is shown to every client |
| Prices stop at 100,000 | The product form says so before sending |
| Photos are saved as 2000 × 1333 (3:2), cut from the middle | Cards show the whole 3:2 photo on light grey, never cropping it again |
| Transparent pictures become **black** when uploaded | The product form asks for a white background and shows a preview |
| Description is plain text with line breaks | Shown as paragraphs, not as invented bullet lists |
| An order is accepted without an address | The checkout page requires one |
| Staff cannot search orders by name or phone | No search field: tabs, dates, and a link from each user |

---

## 3. Mapping by page

50 components. "Needs" are response fields the component cannot work without; for "May be missing", it has a fallback. `<id>` and `<text>` stand for real values. Lists also return `page`, used for page numbers.

### 3.1 Every page

**Route:** All store and dashboard pages

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Account menu** | SH-03, SH-04 | Signed in | `GET /users/getMe` | `name`, `role` | `wishList` |
| **Category bar and menu** | CL-01 | Everyone | `GET /categories?sort=name&limit=50`<br>`GET /subcategories?sort=name&limit=100` | `_id`, `name` | `image` |
| **Search field** | CL-02, SH-10 | Everyone | `GET /products?keyword=<text>&category=<id>&limit=5&fields=title,price,priceAfterDiscount,imageCover` | `title`, `price`, `imageCover` | `priceAfterDiscount` |
| **Cart count** | CL-05 | Client | `GET /cart` | `cartItems.quantity` | – |
| **Product card** | CL-01, CL-02, CL-10 | Everyone; heart and “+” need a client | `GET /brands?sort=name&limit=100` | `_id`, `title`, `price`, `imageCover`, `quantity`, `ratingsQuantity` | `priceAfterDiscount`, `brand`, `colors`, `ratingsAverage` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Account menu** | Sign out (frontend only: deletes the token)<br>Change language (frontend only) | Standard | Guests see “Sign in” | 401: forget the session and show the guest header | Refreshing a token, signing out on the server |
| **Category bar and menu** | Open a filtered list (link) | Standard | Hide the bar | Hide the bar; search still works | A chosen order or “featured” categories, pictures for subcategories |
| **Search field** | Open the results (link) | Keep the previous suggestions | “No matches”; Enter still searches | Hide suggestions; Enter still searches | Brand names, words in another order, spelling help |
| **Cart count** | Open the cart (link) | No number yet | 404 means no cart: show no number | Show no number | – |
| **Product card** | Add one: `POST /cart` (`productId`, `color`)<br>Save: `POST /wishlist` (`productId`)<br>Unsave: `DELETE /wishlist/:productId` | Standard | No rating when `ratingsQuantity` is 0; “Out of stock” when `quantity` is 0 or less | 400 for stock: show “Only 3 available”. Guests go to sign-in | Brand name inside the product, a photo or stock for each colour, delivery date |

### 3.2 Home

**Route:** `/`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Promotion tiles** | CL-01 | Everyone | None | – | – |
| **Category photos** | CL-01 | Everyone | `GET /categories?sort=name&limit=50` | `_id`, `name` | `image` |
| **Deals row and Mega deals** | CL-01 | Everyone | `GET /products?priceAfterDiscount[gt]=0&quantity[gt]=0&sort=-createdAt&limit=12` | `price`, `priceAfterDiscount` | `category.name` |
| **Best sellers row** | CL-01 | Everyone | `GET /products?sold[gt]=0&sort=-sold&limit=12` | `sold` | – |
| **New arrivals row** | CL-01 | Everyone | `GET /products?sort=-createdAt&limit=12` | `createdAt` | – |
| **Brand row** | CL-01 | Everyone | `GET /brands?sort=name&limit=12` | `_id`, `name` | `image` |
| **Top rated and Under EGP 1,000** | CL-01 | Everyone | `GET /products?ratingsAverage[gte]=4&ratingsQuantity[gt]=0&sort=-ratingsAverage&limit=4`<br>`GET /products?price[lte]=1000&quantity[gt]=0&limit=4` | `price`, `imageCover` | `priceAfterDiscount` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Promotion tiles** | Open a filtered list (link) | None: fixed artwork | Hide a tile when its category does not exist | None | Managing banners. The artwork and words live in the frontend, so they must stay true without data |
| **Category photos** | Open the category (link) | Standard | Hide the row; a category without a photo shows its first letter | Standard | – |
| **Deals row and Mega deals** | Same as the product card | Standard | Hide the section | Standard | Sorting by the biggest discount, an end time, “up to 40% off” |
| **Best sellers row** | Same as the product card | Standard | Hide the section | Standard | Sales for a period, such as this month |
| **New arrivals row** | Same as the product card | Standard | Hide the section | Standard | – |
| **Brand row** | Open the brand (link) | Standard | Hide the row; a brand without a picture shows its name | Standard | Popular brands first |
| **Top rated and Under EGP 1,000** | Open the product or list (link) | Standard | Hide the section | Standard | – |

### 3.3 Product list

**Route:** `/products`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Results** | CL-02, SH-10 | Everyone | `GET /products?category=<id>&keyword=<text>&sort=-sold&page=1&limit=20`<br>`GET /products?category=<id>&keyword=<text>&limit=1` | `page.numberOfPages`, `page.currentPage` | `page.next`, `page.prev` |
| **Filters** | CL-02, SH-10 | Everyone | `GET /subcategories?category=<id>&sort=name&limit=100`<br>`GET /brands?sort=name&limit=100`<br>`GET /products?subcategories=<id>&brand=<id>&brand=<id>&price[gte]=50&price[lte]=500&ratingsAverage[gte]=4&ratingsQuantity[gt]=0&priceAfterDiscount[gt]=0&quantity[gt]=0` | `_id`, `name` | – |
| **Sort menu** | CL-02, SH-10 | Everyone | `GET /products?sort=-createdAt`<br>`GET /products?sort=-sold`<br>`GET /products?sort=price`<br>`GET /products?sort=-price`<br>`GET /products?sort=-ratingsAverage` | – | – |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Results** | Change page (link)<br>Same as the product card | Standard | “No products match”, with “Clear filters” and best sellers | 400 for a wrong value in the address: ignore that filter | The total number of results; the second request finds it, because with `limit=1` the page count equals the total |
| **Filters** | Choose or clear a filter (link) | Standard | Hide a group with nothing to choose | Hide that group | Several subcategories at once, colours, counts beside each choice, only the brands sold in this category |
| **Sort menu** | Change the order (link) | None | None | None | Sorting by the price after discount, or by relevance |

### 3.4 Product page

**Route:** `/products/:productId`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Photos** | CL-03 | Everyone | `GET /products/:id` | `imageCover` | `images` |
| **Product details** | CL-03 | Everyone | `GET /products/:id`<br>`GET /brands/:id`<br>`GET /subcategories/:id` | `title`, `description`, `price`, `category.name` | `priceAfterDiscount`, `brand`, `subcategories`, `colors`, `sold`, `ratingsAverage`, `ratingsQuantity` |
| **Buy box** | CL-03, CL-05, CL-10 | Everyone; buying needs a client | `GET /products/:id`<br>`GET /cart` | `price`, `quantity` | `priceAfterDiscount`, `colors` |
| **Best seller label** | CL-03 | Everyone | `GET /products?category=<id>&sold[gt]=0&sort=-sold&limit=1&fields=title` | `_id` | – |
| **Rating summary** | CL-03, CL-12 | Everyone | `GET /products/:id` | `ratingsAverage`, `ratingsQuantity`, `reviews.rating` | – |
| **Review list** | CL-03, CL-12 | Everyone | `GET /products/:productId/reviews?sort=-createdAt&page=1&limit=5`<br>`GET /products/:productId/reviews?rating[gte]=4&rating[lt]=5&sort=-rating` | `rating`, `createdAt`, `user.name`, `user._id` | `title` |
| **Review form** | CL-12 | Client | `GET /products/:id` | `reviews._id`, `reviews.user._id` | – |
| **Similar products** | CL-03 | Everyone | `GET /products?category=<id>&quantity[gt]=0&sort=-sold&limit=13` | `_id` | – |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Photos** | Change the photo (frontend only) | Standard | One photo: hide the small pictures | 404: “Item not found” | Video, zoom sizes, photos linked to a colour. The most is 5: the cover and 4 more |
| **Product details** | Choose a colour (frontend only) | Standard | Hide each missing part; a deleted category leaves the path as Home › product | Standard | Specifications, bullet lists, sizes, warranty, coupons, bank offers. The description is plain text with line breaks |
| **Buy box** | Add one: `POST /cart` (`productId`, `color`)<br>Change quantity: `PUT /cart/:itemId` (`quantity`)<br>Remove: `DELETE /cart/:itemId`<br>Save: `POST /wishlist` (`productId`) | Standard | Out of stock: no buy button, “Save to wishlist” stays | 400 for stock: show how many are available | “Buy now”, adding several at once, delivery date, delivery place |
| **Best seller label** | None | No label | No label | No label | Rank below first place |
| **Rating summary** | Filter reviews by stars (link) | Standard | “No reviews yet. Be the first” | Standard | Counts for each star; they are calculated from `reviews` |
| **Review list** | Filter and sort (link) | Standard | “No reviews with 4 stars” | Standard | Photos, “verified purchase”, helpful votes, reporting, translation, summaries |
| **Review form** | Send: `POST /products/:productId/reviews` (`rating`, `title`)<br>Change: `PUT /reviews/:id` (`rating`, `title`)<br>Delete: `DELETE /reviews/:id` | Standard | Guests see “Sign in to review” | 400: already reviewed; open the existing review | A separate review title and text; checking that the client bought the product |
| **Similar products** | Same as the product card | Standard | Hide the section | Standard | Recommendations; it is the same category without the current product |

### 3.5 Cart

**Route:** `/cart`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Cart lines** | CL-05 | Client | `GET /cart`<br>`GET /products?_id=<id>&_id=<id>&limit=20` | `cartItems._id`, `cartItems.product`, `cartItems.quantity`, `cartItems.price` | `cartItems.color` |
| **Total and coupon** | CL-05 | Client | `GET /cart` | `totalCartPrice` | `totalPriceAfterDiscount` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Cart lines** | Change quantity: `PUT /cart/:itemId` (`quantity`)<br>Remove: `DELETE /cart/:itemId`<br>Clear: `DELETE /cart` | Standard | 404 or no lines: “Your cart is empty”, with best sellers | 400 for stock: keep the old quantity and show how many are available | Product names and photos in the cart; the second request loads them, 20 products at a time |
| **Total and coupon** | Apply a coupon: `PUT /cart/applyCoupon` (`couponName`)<br>Go to checkout (link) | Standard | No discount line without a coupon | 400: “This coupon is not valid or has expired” | The coupon’s name or percentage, a button to remove it, a list of coupons |

### 3.6 Checkout

**Route:** `/checkout` and `/orders/:orderId/confirmation`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Address** | CL-06, CL-11 | Client | `GET /addresses` | `_id`, `alias`, `details`, `phone` | `city`, `postalCode` |
| **Payment** | CL-06 | Client | None | – | – |
| **Review and place order** | CL-06 | Client | `GET /cart` | `_id`, `cartItems.price`, `cartItems.quantity`, `totalCartPrice` | `totalPriceAfterDiscount` |
| **Order confirmation** | CL-07 | Client | `GET /orders/:id` | `_id`, `createdAt`, `totalOrderPrice`, `cartItems.product.title`, `cartItems.product.imageCover` | `shippingAddress.city` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Address** | Choose (frontend only)<br>Add: `POST /addresses` (`alias`, `details`, `phone`, `city`, `postalCode`) | Standard | Open the address form | Show each message under its field | Editing an address, a default address, delivery areas |
| **Payment** | None | None | None | None | A choice of payment. Cash on delivery is shown as a fact, not as an option, until card payment works (B5) |
| **Review and place order** | Place order: `POST /orders/:id` (`shippingAddress.details`, `shippingAddress.phone`, `shippingAddress.city`, `shippingAddress.postalCode`) | The button is disabled, so one press makes one order | Empty cart: go to `/cart` | 400 for stock: name the product and link to the cart. The API accepts an order with no address, so the page must require it | Delivery dates, delivery choices, notes, gift options |
| **Order confirmation** | Open the order (link) | Standard | None | 404: link to My orders | A confirmation email, a short order number |

### 3.7 Client account

**Route:** `/orders`, `/wishlist` and `/account/…`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **My orders** | CL-08 | Client | `GET /orders?sort=-createdAt&page=1&limit=10`<br>`GET /orders?isDelivered=false&sort=-createdAt`<br>`GET /orders?isDelivered=true&sort=-createdAt` | `_id`, `createdAt`, `totalOrderPrice`, `isPaid`, `isDelivered`, `cartItems.quantity` | `cartItems.product.title`, `cartItems.product.imageCover` |
| **Order details** | CL-09 | Client | `GET /orders/:id` | `cartItems.quantity`, `cartItems.price`, `totalOrderPrice`, `paymentMethodType`, `isPaid`, `isDelivered` | `cartItems.product.title`, `cartItems.color`, `shippingAddress.details`, `shippingAddress.phone`, `shippingAddress.city`, `shippingAddress.postalCode`, `paidAt`, `deliverAt` |
| **Wishlist** | CL-10 | Client | `GET /wishlist` | `title`, `price`, `imageCover`, `quantity` | `priceAfterDiscount`, `colors` |
| **My addresses** | CL-11 | Client | `GET /addresses` | `_id`, `alias`, `details`, `phone` | `city`, `postalCode` |
| **My reviews** | CL-12 | Client | `GET /reviews?user=<id>&sort=-createdAt&limit=20`<br>`GET /products?_id=<id>&_id=<id>&limit=20&fields=title,imageCover` | `_id`, `rating`, `product`, `createdAt` | `title` |
| **Profile** | SH-05 | Signed in | `GET /users/getMe` | `name`, `email` | `phone` |
| **Change password** | SH-06 | Signed in | None | – | – |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **My orders** | Filter by state (link)<br>Open an order (link) | Standard | “No orders yet”, with a link to the store | Standard | Searching orders |
| **Order details** | Copy the order number (frontend only) | Standard | A deleted product shows “Product no longer available” | 404: “Item not found” | Cancelling, tracking, invoices, returns |
| **Wishlist** | Remove: `DELETE /wishlist/:productId`<br>Add one: `POST /cart` (`productId`, `color`) | Standard | “Nothing saved yet” | Standard | Several lists, sharing |
| **My addresses** | Add: `POST /addresses` (`alias`, `details`, `phone`, `city`, `postalCode`)<br>Delete: `DELETE /addresses/:addressId` | Standard | “No addresses yet” | 400: name already used, or phone not Egyptian or Saudi | Editing |
| **My reviews** | Change: `PUT /reviews/:id` (`rating`, `title`)<br>Delete: `DELETE /reviews/:id` | Standard | “You have not reviewed anything” | Standard | The product’s name inside the review; the second request loads it |
| **Profile** | Save: `PUT /users/updateMe` (`name`, `email`, `phone`) | Standard | None | 400: email in use, or phone not Egyptian or Saudi | Changing the photo, closing the account (B7) |
| **Change password** | Save: `PUT /users/changeMyPassword` (`currentPassword`, `password`, `passwordConfirm`) | None | None | 400: wrong current password | `$` in passwords: the backend removes it, so the form refuses it |

### 3.8 Sign-in pages

**Route:** `/sign-in`, `/sign-up`, `/forgot-password`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Sign in** | SH-01 | Everyone | None | `role`, `name` | – |
| **Sign up** | CL-04 | Everyone | None | `role`, `name` | – |
| **Recover password** | SH-02 | Everyone | None | – | – |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Sign in** | Sign in: `POST /auth/login` (`email`, `password`) | None | None | 401: “Wrong email or password” | Google or phone sign-in, “remember me” |
| **Sign up** | Create account: `POST /auth/signup` (`name`, `email`, `password`, `passwordConfirm`) | None | None | 400: under each field | Confirming the email, a phone number |
| **Recover password** | Send code: `POST /auth/forgotPassword` (`email`)<br>Check code: `POST /auth/verifyResetCode` (`email`, `code`)<br>Save: `PUT /auth/resetPassword` (`email`, `newPassword`) | None | None | 404: no such email, or a wrong or expired code. 429: too many tries | A reset link |

### 3.9 Dashboard: orders

**Route:** `/dashboard`, `/dashboard/orders` and its details

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **What needs doing** | MG-01 | Staff | `GET /orders?isDelivered=false&limit=1`<br>`GET /orders?isDelivered=true&isPaid=false&limit=1`<br>`GET /products?quantity[lte]=5&limit=1` | `page.numberOfPages` | – |
| **Low stock list** | MG-01, MG-02 | Staff | `GET /products?quantity[lte]=5&sort=quantity&limit=5` | `title`, `imageCover`, `quantity` | – |
| **Orders table** | MG-07, SH-10 | Staff | `GET /orders?isDelivered=false&sort=-createdAt&page=1&limit=20`<br>`GET /orders?isDelivered=true&isPaid=false&createdAt[gte]=2026-12-01&createdAt[lt]=2027-01-01` | `_id`, `createdAt`, `totalOrderPrice`, `isPaid`, `isDelivered`, `paymentMethodType` | `user.name`, `user.phone`, `shippingAddress.city`, `cartItems.product.imageCover` |
| **Staff order details** | MG-08 | Staff | `GET /orders?_id=<id>` | `_id`, `cartItems.quantity`, `cartItems.price`, `totalOrderPrice`, `isPaid`, `isDelivered` | `user.name`, `user.email`, `user.phone`, `shippingAddress.details`, `shippingAddress.phone`, `shippingAddress.city`, `shippingAddress.postalCode`, `cartItems.color`, `paidAt`, `deliverAt` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **What needs doing** | Open the filtered list (link) | Standard | “0”, in quiet colours | Show “–” and a retry | Sales totals, charts, visitors: there is no statistics endpoint |
| **Low stock list** | Edit the product (link) | Standard | “Stock looks good” | Standard | A different limit for each product |
| **Orders table** | Filter by state and date (link)<br>Open an order (link) | Standard | “No orders to deliver” | A deleted client shows “Deleted user” | Searching by client, phone or part of a number |
| **Staff order details** | Mark as delivered: `PUT /orders/:id/deliver`<br>Mark as paid: `PUT /orders/:id/pay` | Standard | 200 with an empty list means “Item not found” | After an error, load the order again before retrying | Undoing either action, cancelling (approved, not built), editing, printing |

### 3.10 Dashboard: catalog

**Route:** `/dashboard/products`, `/categories`, `/subcategories`, `/brands` and their forms

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Products table** | MG-02, AD-01, SH-10 | Staff; delete is admin only | `GET /products?keyword=<text>&category=<id>&sort=-createdAt&page=1&limit=20` | `_id`, `title`, `price`, `quantity`, `imageCover` | `priceAfterDiscount`, `category.name`, `sold` |
| **Product form** | MG-02 | Staff | `GET /products/:id`<br>`GET /categories?sort=name&limit=50`<br>`GET /subcategories?category=<id>&sort=name&limit=100`<br>`GET /brands?sort=name&limit=100` | `title`, `description`, `price`, `quantity`, `category`, `imageCover` | `priceAfterDiscount`, `subcategories`, `brand`, `colors`, `images` |
| **Categories, subcategories and brands** | MG-03, MG-04, MG-05, AD-01 | Staff; delete is admin only | `GET /categories?keyword=<text>&sort=name`<br>`GET /subcategories?category=<id>&sort=name`<br>`GET /brands?keyword=<text>&sort=name`<br>`GET /categories/:id` | `_id`, `name` | `image` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Products table** | Edit (link)<br>Delete: `DELETE /products/:id` | Standard | “No products yet”, with “Add a product” | Standard | Actions on several products, hiding a product, import and export |
| **Product form** | Create: `POST /products` (`title`, `description`, `quantity`, `price`, `priceAfterDiscount`, `category`, `subcategories`, `brand`, `colors`, `imageCover`, `images`)<br>Save: `PUT /products/:id` (`title`, `description`, `quantity`, `price`, `priceAfterDiscount`, `category`, `subcategories`, `brand`, `colors`, `imageCover`, `images`) | Standard | None | 400: under each field. A price above 100,000 is refused | Changing one gallery photo: new photos replace all of them. Drafts, sizes, stock for each colour |
| **Categories, subcategories and brands** | Create: `POST /categories` (`name`, `image`)<br>Create: `POST /subcategories` (`name`, `category`)<br>Create: `POST /brands` (`name`, `image`)<br>Save: `PUT /categories/:id` (`name`, `image`)<br>Save: `PUT /subcategories/:id` (`name`, `category`)<br>Save: `PUT /brands/:id` (`name`, `image`)<br>Delete: `DELETE /categories/:id`<br>Delete: `DELETE /subcategories/:id`<br>Delete: `DELETE /brands/:id` | Standard | “Nothing here yet”, with a create button | 409: the name is already used | Protection on delete: products stay without their category, so the page counts them first with `limit=1` |

### 3.11 Dashboard: coupons, reviews and users

**Route:** `/dashboard/coupons`, `/reviews`, `/users`

| Component | Features | Access | Requests | Needs | May be missing |
|---|---|---|---|---|---|
| **Coupons** | MG-06, SH-10 | Staff | `GET /coupons?keyword=<text>&sort=expire`<br>`GET /coupons/:id` | `_id`, `name`, `discount`, `expire` | – |
| **Reviews** | MG-09, SH-10 | Staff | `GET /reviews?rating[lte]=2&sort=-createdAt&page=1&limit=20`<br>`GET /reviews?product=<id>`<br>`GET /products?_id=<id>&_id=<id>&limit=20&fields=title,imageCover` | `_id`, `rating`, `product`, `createdAt` | `title`, `user.name` |
| **Users table** | AD-02, SH-10 | Admin | `GET /users?keyword=<text>&role=manager&sort=-createdAt&page=1&limit=20` | `_id`, `name`, `email`, `role` | `phone`, `profileImg`, `createdAt` |
| **User form** | AD-03, AD-04 | Admin | `GET /users/:id`<br>`GET /orders?user=<id>&sort=-createdAt` | `name`, `email`, `phone`, `role` | `profileImg` |

| Component | Actions, and fields sent | Loading | Empty | Error | Not supported |
|---|---|---|---|---|---|
| **Coupons** | Create: `POST /coupons` (`name`, `expire`, `discount`)<br>Save: `PUT /coupons/:id` (`name`, `expire`, `discount`)<br>Delete: `DELETE /coupons/:id` | Standard | “No coupons yet” | 400 or 409: the name is already used | Fixed amounts, minimum order, limits for each client, number of uses |
| **Reviews** | Delete: `DELETE /reviews/:id` | Standard | “No reviews yet” | Standard | Searching review text, replying, hiding |
| **Users table** | Edit (link)<br>Delete: `DELETE /users/:id` | Standard | “No users match” | Standard | Searching by email or phone, blocking a user |
| **User form** | Create: `POST /users` (`name`, `email`, `password`, `passwordConfirm`, `phone`, `role`, `profileImg`)<br>Save: `PUT /users/:id` (`name`, `email`, `phone`, `role`, `profileImg`) | Standard | None | 400: email in use, or phone missing | Setting a new password (B7) |

---

## 4. Limits, and what to do about them

**Leave out:** the API has no data for it and showing it would mislead. **Simplify:** a smaller version works today. **Add later:** worth a backend change.

| # | Limit | Effect on people | In the design now | Recommendation |
|---|---|---|---|---|
| 1 | No delivery dates, returns, warranty, instalments, bank offers or other sellers | Fewer reasons to trust | Not shown. "Pay when you receive it" is true and shown | **Leave out** |
| 2 | Orders cannot be cancelled | Clients must contact the store | A clear sentence before ordering | **Add before launch** (approved, not built) |
| 3 | No contact number anywhere | Nobody to ask | A space for it in the footer and on orders | **Needed from you** |
| 4 | Card payment cannot start from a browser | Cash only | No payment choice | **Add in release 2** (B5) |
| 5 | Photos are cut to 3:2, transparent ones turn black, and only one large size is saved | Tall products lose their top and bottom; slow lists on phones | Whole photo on grey, and advice in the form | **Add before real products:** fit the whole photo on white, and save a small size |
| 6 | Search returns 500 for `(` or `c++`, needs the exact phrase, and ignores brands | "Sony headphones" can find nothing | Escaping, and helpful empty results | **Add later:** escape in the backend and search each word |
| 7 | Price filter and sort ignore discounts | A sale product can look out of order | "Full price" labels | **Add later:** store the final price |
| 8 | Brand names are not in products, and names and photos are not in the cart | More requests | Loaded separately | **Add later** (B6 covers the cart) |
| 9 | No total in lists | One more request | `limit=1` request | **Add later** |
| 10 | One subcategory at a time; no colour filter; no counts beside filters | Less precise filtering | Links, and no colour filter | **Simplify** |
| 11 | Colours are free text, with no photo or stock of their own | Choosing "Blue" does not change the photo | A dot for known colours, the word for others | **Simplify** |
| 12 | Banners cannot be managed | Changing one needs a frontend release | Fixed artwork that links to real lists | **Simplify** |
| 13 | Reviews have one text, no photos and no purchase check | Weaker proof than Amazon or Noon | Rating bars, text, name and date | **Simplify**; a purchase check could come later |
| 14 | The cart does not say which coupon is active, and it cannot be removed | Confusing after a reload | "Coupon discount" with the amount, and a note | **Add later** |
| 15 | Order numbers are 24 characters, and staff cannot search part of one | Hard to read on the phone | Date and total identify an order; the full number has a copy button | **Add later:** a short number |
| 16 | Staff cannot search orders by client or phone | Slower answers to callers | Tabs, dates and page numbers | **Add later** |
| 17 | No statistics | No sales chart | Counts of work to do | **Leave out** for release 1 |
| 18 | Deleting a category, brand or product leaves related records | Missing names | Fallback text, and a count before deleting | **Add later** (B8) |

---

## 5. Endpoint coverage

59 of 63 endpoints are used. The Stripe webhook is called by Stripe, not by the frontend.

| Method and path | Roles | Used by |
|---|---|---|
| `GET /categories` | public | Category bar and menu, Category photos, Product form, Categories, subcategories and brands |
| `POST /categories` | admin, manager | Categories, subcategories and brands |
| `GET /categories/:id` | public | Categories, subcategories and brands |
| `PUT /categories/:id` | admin, manager | Categories, subcategories and brands |
| `DELETE /categories/:id` | admin | Categories, subcategories and brands |
| `GET /subcategories` | public | Category bar and menu, Filters, Product form, Categories, subcategories and brands |
| `POST /subcategories` | admin, manager | Categories, subcategories and brands |
| `GET /subcategories/:id` | public | Product details |
| `PUT /subcategories/:id` | admin, manager | Categories, subcategories and brands |
| `DELETE /subcategories/:id` | admin | Categories, subcategories and brands |
| `GET /brands` | public | Product card, Brand row, Filters, Product form, Categories, subcategories and brands |
| `POST /brands` | admin, manager | Categories, subcategories and brands |
| `GET /brands/:id` | public | Product details |
| `PUT /brands/:id` | admin, manager | Categories, subcategories and brands |
| `DELETE /brands/:id` | admin | Categories, subcategories and brands |
| `GET /products` | public | Search field, Deals row and Mega deals, Best sellers row, New arrivals row, Top rated and Under EGP 1,000, Results, Filters, Sort menu, Best seller label, Similar products, Cart lines, My reviews, What needs doing, Low stock list, Products table, Reviews |
| `POST /products` | admin, manager | Product form |
| `GET /products/:id` | public | Photos, Product details, Buy box, Rating summary, Review form, Product form |
| `PUT /products/:id` | admin, manager | Product form |
| `DELETE /products/:id` | admin | Products table |
| `GET /users/getMe` | user, manager, admin | Account menu, Profile |
| `PUT /users/changeMyPassword` | user, manager, admin | Change password |
| `PUT /users/updateMe` | user, manager, admin | Profile |
| `DELETE /users/deleteMe` | user, manager, admin | **Not used.** Does not close the account (B7) |
| `GET /users` | admin | Users table |
| `POST /users` | admin | User form |
| `GET /users/:id` | admin | User form |
| `PUT /users/:id` | admin | User form |
| `DELETE /users/:id` | admin | Users table |
| `PUT /users/changePassword/:id` | admin | **Not used.** Needs the user’s current password (B7) |
| `POST /auth/signup` | public | Sign up |
| `POST /auth/login` | public | Sign in |
| `POST /auth/forgotPassword` | public | Recover password |
| `POST /auth/verifyResetCode` | public | Recover password |
| `PUT /auth/resetPassword` | public | Recover password |
| `GET /reviews` | public | Review list, My reviews, Reviews |
| `POST /reviews` | user | Review form |
| `GET /reviews/:id` | public | **Not used.** Not needed: the lists already hold every field |
| `PUT /reviews/:id` | user | Review form, My reviews |
| `DELETE /reviews/:id` | manager, admin, user | Review form, My reviews, Reviews |
| `POST /wishlist` | user | Product card, Buy box |
| `GET /wishlist` | user | Wishlist |
| `DELETE /wishlist/:productId` | user | Product card, Wishlist |
| `POST /addresses` | user | Address, My addresses |
| `GET /addresses` | user | Address, My addresses |
| `DELETE /addresses/:addressId` | user | My addresses |
| `GET /coupons` | admin, manager | Coupons |
| `POST /coupons` | admin, manager | Coupons |
| `GET /coupons/:id` | admin, manager | Coupons |
| `PUT /coupons/:id` | admin, manager | Coupons |
| `DELETE /coupons/:id` | admin, manager | Coupons |
| `GET /cart` | user | Cart count, Buy box, Cart lines, Total and coupon, Review and place order |
| `POST /cart` | user | Product card, Buy box, Wishlist |
| `DELETE /cart` | user | Cart lines |
| `PUT /cart/applyCoupon` | user | Total and coupon |
| `DELETE /cart/:itemId` | user | Buy box, Cart lines |
| `PUT /cart/:itemId` | user | Buy box, Cart lines |
| `GET /orders/checkout-session/:id` | user | **Not used.** Card payment, release 2 (B5) |
| `GET /orders` | user, admin, manager | My orders, What needs doing, Orders table, Staff order details, User form |
| `POST /orders/:id` | user | Review and place order |
| `GET /orders/:id` | user | Order confirmation, Order details |
| `PUT /orders/:id/pay` | admin, manager | Staff order details |
| `PUT /orders/:id/deliver` | admin, manager | Staff order details |

### Fields that are not shown

| Field | Why |
|---|---|
| `slug` | Products open by id (R2 in the routes) |
| `updatedAt` | Not useful to people |
| `createdAt` on products | Used for sorting only |
| `taxPrice`, `shippingPrice` on orders | Always 0 today. Shown only if above 0 |
| `active` on users | Changes nothing in the backend (B7) |
| Password fields | Never returned |

---

## 6. Consistency audit

Run on 31 December 2026 against the current code.

| # | Check | Result |
|---|---|---|
| 1 | Every page has a data source | Passed: 50 components, 74 requests, 94 live requests answered 200 across the allowed roles |
| 2 | Every shown field exists, or is listed as calculated | Passed: 209 fields |
| 3 | Every form field is accepted | Passed: 100 fields |
| 4 | Every action has an endpoint | Passed: 50 actions |
| 5 | Every filter and sort works | Passed: 53 filters, 38 sorts, 8 searches |
| 6 | Status labels match the backend | Passed: four labels from two real fields |
| 7 | Role rules match | Passed: 57 action checks and 94 read checks |
| 8 | Checkout matches the backend | Passed: saved address, cash, one order; stock is checked again |
| 9 | Nothing unsupported looks real | Passed after corrections, below |
| 10 | No important data is ignored | Passed: every endpoint and field is used or explained above |

Checks 6, 8 and 9 were done by reading the code and the mockup; the others by script. The mockup now draws every page in this document.

### What the audit corrected in the earlier design

| Earlier mockup | Problem | Now |
|---|---|---|
| A phone at EGP 116,800 | The API refuses prices above 100,000 | Realistic prices |
| "Sign in" beside a cart with 2 items | Guests have no cart | The header matches one state |
| "+" added a product without asking its colour | The order would not say which colour | Colour first |
| Tick boxes for product type | Two subcategories together return nothing | One choice |
| "Up to 40% off" on deal tiles | The API cannot find the biggest discount | Real products with their real discount |
| Bullet list "About this bag" | The description is plain text | Paragraphs |
| "Coupon SAVE10" in the summary | The cart does not return the coupon's name | "Coupon discount" |
| Nearly square, cut-out product photos | Uploads become 3:2 JPEG files | Photos made the same way as the backend makes them |
| No "New arrivals" or brands on the home page | Both are in the approved scope | Added |
| No reviews on the product page | The API has them | Rating bars, list and form |
