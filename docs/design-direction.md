# Design Direction

How **olea**, the store and its dashboard, should look and behave: **a mix of Noon and Amazon**. **Status: approved on 2026-12-31.** The files to build from are in the [design package](../design/README.md).

Items marked ⭐ are the store owner's own choices. The rest was proposed, then approved with the design.

It covers the features in the [feature scope](feature-scope.md), the [user flows](user-flows.md) and the proposed [routes](information-architecture.md).

**The API comes first.** Every component here is matched to real endpoints and fields in the [API-to-UI mapping](api-ui-mapping.md). When a screenshot shows something the API cannot do, this design offers something that works instead.

**Two terms from the request**
- **"Provider" means Manager.** The store has no outside sellers; managers run the catalog and orders.
- **Calendars:** the screenshots show none and the store has no appointments. Only two date fields are needed: the order filter and the coupon expiry.

---

## 1. What we take from the screenshots

| Pattern | Seen in | How we use it |
|---|---|---|
| Bright header with a large search | Noon | Yellow top bar ⭐ |
| Dark second bar with categories | Amazon | Near-black category row ⭐ |
| Category pictures in a row | Noon, Alibaba | Under the home banner ⭐ |
| Three blocks side by side: reasons, mega deals, in focus | Noon | On the home page, under the categories |
| Card with a grey photo area, heart, "+" and colours | Noon, B.TECH | Our product card ⭐ |
| Small "EGP", large number, small raised decimals | Amazon, Noon | Every price |
| "Was" price crossed out, with "10% off" in red | Amazon | Under or beside the price |
| Full-width yellow "Add to cart" | Amazon | Cards on the product list |
| "1–20 of 134 results" with sorting on the other side | Amazon | Top of the product list |
| Large average, stars and a bar for each star | Amazon, Noon | Reviews on the product page |
| Buttons that jump to details and reviews | Noon | Product page |
| "Know before you buy" | Noon | Buy box, with true facts only |
| Gallery, details and buy box side by side | Amazon, Noon | Product page |
| Path at the top (Home › Phones) | Amazon, Noon | Product list and product page |
| Title on two lines, then rating, then a bold price | Amazon, Noon | Every product card |
| White cards on a light grey page | Alibaba | Every page ⭐ |
| Tight cards, wider space between sections | All | Dense, but easy to scan |
| Sideways rows with arrows | All | Category and product rows |

**Tables and full forms** do not appear in the screenshots, so those designs are proposals.

### What we leave out

The API has no data for these, so showing them would mislead clients:

- Delivery dates, countdowns and a delivery location
- Instalments, bank offers, returns and warranty
- Other sellers and "bought in past month"
- "Verified purchase", review photos, "helpful" votes and separate review titles
- "Up to 40% off", because the API cannot find the biggest discount
- Coupon codes on product pages

"Buy now" is also left out: it would order everything already in the cart.

---

## 2. Visual direction

**Noon's energy on Amazon's structure.** A bright, confident header; clean white cards; strong prices; and clear deals.

1. **Yellow means the brand, or "buy".** It fills the header and the buying buttons. On white pages nothing else is yellow, except one petal of the logo.
2. **Near-black gives weight:** category row, footer, main text and other main buttons.
3. **Red means a lower price or a problem.** The only exceptions are the cart number and a saved heart.
4. **Products first.** Photos bring the rest of the colour.
5. **Only true claims.** Every number comes from the API, or is calculated from it: "Only 3 left" is real stock.
6. **Dense, not crowded.** Remove words before shrinking them.
7. **Colour never speaks alone.** Every status also has a word.
8. **English and Arabic are equal.** Everything works in both directions.

**A risk to know:** people connect a yellow header with Noon. The near-black category row and search button, and the olea logo, keep the store different.

---

## 3. Colours

| Name | Value | Use |
|---|---|---|
| **Near-black** ⭐ | `#111827` | Text, category row, footer, dashboard menu, main buttons (hover `#1F2937`) |
| **Yellow** ⭐ | `#FACC15` | Header, buying buttons (hover `#EAB308`), selected page in the dashboard |
| **White** ⭐ | `#FFFFFF` | Cards, forms, tables |
| **Light grey** ⭐ | `#F3F4F6` | Page background |
| Red | `#DC2626` | Discount, delete, errors, cart number, saved heart. As text, on white only; the price itself stays near-black |
| Green | `#15803D` | In stock, success. Labels: `#166534` on `#DCFCE7` |
| Brown | `#92400E` on `#FEF3C7` | Low stock, payment to collect, warnings |
| Blue | `#1D4ED8` | Links. Labels: `#1E40AF` on `#DBEAFE` |
| Dark orange | `#D97706` | Rating stars, always beside the number |
| Quiet text | `#4B5563` | Secondary text |
| Field border | `#6B7280` | Inputs |
| Line | `#E5E7EB` | Dividers and card edges |

**Readability.** Normal text needs a contrast of at least 4.5:

| Pair | Contrast |
|---|---|
| Near-black on yellow | 11.5 |
| White on near-black | 17.7 |
| Quiet text on the page | 6.8 |
| Blue link on white | 6.7 |
| Green on white | 5.0 |
| Red on white | 4.8 |
| **Yellow on white** | **1.5: never use it for text or icons** |

---

## 4. Typography

**Cairo** ⭐ for Arabic and English. It is free and clear in both. **Keep the font files inside the project** instead of loading them from Google: when Cairo cannot load, a thicker font replaces it and every headline looks bold.

**Headlines are light** ⭐: size and space make them stand out, not thick letters. **600 is the heaviest weight anywhere.**

| Style | Desktop | Phone | Weight |
|---|---|---|---|
| Banner title | 46 | 28 | 600 |
| Page title | 26 | 26 | 600 |
| Section title | 23 | 20 | 600 |
| Product title on its page | 25 | 25 | 500 |
| Price on the product page | 40 | 40 | 600 |
| Price on a card | 23 | 20 | 600 |
| Brand on a card, buttons, chosen items | 15–16 | 15–16 | 600 |
| Card titles, menus, field names | 14–15 | 14–15 | 500 |
| Normal text and tables | 15–16 | 15–16 | 400 |
| Small notes | 13–14 | 13–14 | 400 |

- Line height is 1.7 for long text and 1.45 elsewhere, because Cairo's letters are tall.
- No all-capitals and no letter spacing; neither works in Arabic.
- **Prices:** small "EGP", a large number and small raised decimals, as in your screenshots. In a line of text, write `EGP 1,250.00`. Use 0–9 in both languages.

## 5. Spacing and sizes

| Item | Value |
|---|---|
| Steps | 4, 8, 12, 16, 24, 32, 48 |
| Inside a card / between cards | 13 / 14 (10 on phones) |
| Between sections | 22 |
| Corners ⭐ softly rounded | 8 for buttons and fields, 12 for cards |
| Buttons, fields and "+" | At least 44 high; 38 inside dashboard tables on a computer |
| Page width | Up to 1720, as on Amazon and Noon; the dashboard fills the screen |
| Products per row | 6 in home rows; on the list 5 wide screen, 4 laptop, 3 tablet, 2 phone |
| Product photo area | 5:4, light grey. The whole photo shows, never cropped again |
| Shadows | Only on floating items: menus, dialogs, fixed bars |

---

## 6. Components

### Logo ⭐

The olea logo is a small wordmark with four petals, one of them yellow (`#FEC804`). Its yellow petal cannot be seen on the yellow header, so there are three versions:

| Background | Petals and word | Fourth petal | Used on |
|---|---|---|---|
| White | Logo navy `#021733` | Yellow | Sign-in pages |
| Yellow | Logo navy `#021733` | **White** | Store header |
| Near-black | White | Yellow | Footer, dashboard menu |

- The petals are as tall as the letter "l" and stand on the same line as the word ⭐. In the original file they are taller.
- 30 high in the header and footer, 26 on phones, with empty space around it as wide as one petal. In the footer, 14 below it.
- The four petals alone are used for the browser tab and other small places.
- Never stretch it, recolour it another way, or mirror it in Arabic. The name is always lowercase: **olea**.

### Header ⭐

```
┌──────────────────────────────────────────────────────────┐
│ YELLOW  LOGO  [ Search products…            ][ 🔍 ]      │
│                         عربي   Account   Wishlist   Cart │
├──────────────────────────────────────────────────────────┤
│ NEAR-BLACK  ☰ All categories   Phones   Fashion   Home   │
└──────────────────────────────────────────────────────────┘
```

White search field with a near-black button. Clients see their name and the number of pieces in the cart: white on a small red circle over the top right of the cart icon ⭐, in Arabic too. Above 99 it shows "99+"; an empty cart shows no circle. Guests see "Sign in" and no number. When scrolling down, only the yellow bar stays.

### Search
- After two letters, suggest up to 5 products with photo and price, and matching categories.
- Search looks for the exact phrase in titles and descriptions, so the field says "Search products", without promising brands.
- Keep the words in the search field on the results page.
- No results: suggest fewer words, and show categories and best sellers.

### Product card ⭐

```
   Home rows                  Product list
┌────────────────────┐     ┌────────────────────┐
│ -35%            ♡  │     │ -35%            ♡  │
│    whole photo     │     │    whole photo     │
│    on grey     (+) │     │    on grey         │
├────────────────────┤     ├────────────────────┤
│ Brand              │     │ ● ● 2 colours      │
│ Title on two       │     │ Brand              │
│ lines at most      │     │ Title on two lines │
│ ★ 4.3 (12)         │     │ 4.3 ★★★★☆ (12)     │
│ EGP 450⁰⁰ Was 690  │     │ EGP 450⁰⁰ Was 690  │
│ ● ● ●              │     │ [  Add to cart   ] │
└────────────────────┘     └────────────────────┘
```

- **Adding a product with several colours asks for the colour first.** With one colour, it is chosen automatically.
- The rating appears only when there are reviews; otherwise "No reviews yet".
- "Only 3 left" replaces the colours in home rows, and appears above the button on the list.
- The backend stores colours as free text. Show a dot for known colours and the word for the rest.
- Out of stock: faded photo, "Out of stock", and no buying button.

### Buttons

| Type | Look | Used for |
|---|---|---|
| Buy ⭐ | Yellow, near-black text | Add to cart, checkout, place order |
| Main ⭐ | Near-black, white text | Sign in, save, apply filters |
| Second | White with a near-black edge | View cart, cancel |
| Delete | Red, only inside a confirmation | Delete |

One buy button per screen area. Every button has a clear look for keyboard focus, loading and disabled.

### Dropdown lists ⭐
Our own list everywhere, never the browser's: white, 12 corners, a soft shadow and 40 high rows (44 on touch screens). The row under the pointer is light grey; the chosen row is 600 weight with a near-black tick. **No other colours.** It opens upwards when there is no room below, and works with arrow keys, Enter, Escape and typing the first letters.

### Icons
Thin lines. The heart ⭐ is the thinnest (1.25), and fills with red only when the product is saved.

### Footer
Near-black, with 46 space above and below ⭐ (38 on phones).

### Forms
Label above, short help below, and errors in red under the field. One column. Phone and email always read left to right.

### Tables
White rows with thin lines, and clear column names. Text starts at the side, and numbers align at the end. "Edit" sits at the end of each row, with a small grey delete icon beside it for people who may delete.

### Order status

| State | Client sees | Staff see | Colour |
|---|---|---|---|
| Placed | Preparing, pay on delivery | To deliver, unpaid | Blue |
| Delivered, unpaid | Delivered, payment pending | Payment to collect | Brown |
| Paid, not delivered | Preparing, paid | To deliver, paid | Blue |
| Complete | Delivered, paid | Complete | Green |

The API stores only "delivered" and "paid". No other step, such as "Shipped", is shown.

### Dates
- **Order filter:** Today, Last 7 days, Last 30 days, or a from–to calendar.
- **Coupon expiry:** one date, with past days disabled.
- Write months as words: `31 Dec 2026`.

### Messages
"Added to cart" appears briefly with a "View cart" link. Errors stay until fixed. While loading, grey shapes hold the place of the content.

---

## 7. Client experience

**Goal: find, trust, buy.**

### Home ⭐ balanced

```
[ large banner            ] [ tile ] [ tile ] [ tile ]
 ( )    ( )    ( )    ( )    ( )    ( )    ( )     ›
[ More reasons to shop ] [ Mega deals ] [ In focus  ]
DEALS           [card] [card] [card] [card] [card]  ›
BEST SELLERS    [card] [card] [card] [card] [card]  ›
NEW ARRIVALS    [card] [card] [card] [card] [card]  ›
SHOP BY BRAND   [Anker] [Apple] [Sony] …
```

- **Banner and tiles are fixed artwork** in the frontend, because the API has no banners. Their words make no claim about prices or discounts that could become false.
- **Mega deals** are four real products with their real discounts, never "up to 40% off".
- Nothing moves by itself. A section without products is hidden, so a new store never looks empty.

### Product list
- **Top bar:** "1–20 of 134 results in Phones", and sorting: best selling, newest, full price, top rated.
- **Filters at the side:** subcategory as links, because the API accepts one; brands as tick boxes; 4 stars and up; full price; in stock; on sale.
- **"Full price"** is the price before discount. The API filters and sorts by it, so the label says so.
- Chosen filters appear above the products and can be removed one by one.

### Product page
Small photos, a large photo, details, then a **buy box** that stays visible.

- **Photos can be swiped** ⭐ with a finger or dragged with the mouse. Arrows, the small photos and the keyboard move them too, and a counter shows "2 / 5". The API allows 5 photos: the cover and 4 more. With one photo, the arrows and counter are hidden.

- **Details:** brand link, title, rating, number sold, "Best seller in Bags" when true, price, "Was" and discount, colours, and the first lines of the description.
- **Buy box:** price, stock, "Add to cart" and "Save to wishlist". Each press adds one; after the first, it becomes "− 1 +".
- **"Know before you buy":** pay in cash when you receive it; orders cannot be cancelled online.
- **Buttons below** jump to details, reviews and similar products.
- The description is plain text, so it is shown as paragraphs.

### Ratings and reviews

```
Ratings                 Reviews        [All stars] [Newest first]
4.3 ★★★★☆               (M) Malak Adel
Based on 12 reviews     ★★★★★ Reviewed on 30 December 2026
5★ ███████   58%        Exactly like the photo…
4★ ███       25%
…                       (O) Omar Khaled
[ Write a review ]      ★★★★★ …
```

- Pressing a bar shows only those reviews.
- Each review has a name, stars, date and one text. The circle holds the first letter of the name.
- A client writes one review for each product, then can change or delete it.

### Cart and checkout
- **Cart:** items on one side and a fixed summary on the other. The summary shows "Coupon discount" without the coupon's name, because the API does not return it. A note says that changing the cart removes the coupon.
- **Checkout is one page:** address (required), cash on delivery, review. Cash is shown as a fact, not a choice. The category row is hidden.
- The button shows the amount: **"Place order, EGP 1,250.00"**. Above it: "Orders cannot be cancelled online."
- **Confirmation:** order number, what happens next, and a link to the order.

### Sign in, sign up and recover password
One small white card on the grey page, with the original logo above it and no menus. After signing in, clients return to the page they came from. "Recover password" shows its three steps on one page: email, code, new password.

### Trust
Real reviews with their number, real stock, the price before and after discount, "Pay when you receive it", and a phone or WhatsApp number.

### Account
A side menu with orders first. Each order shows its status, date, total and product photos. The API's order numbers are 24 characters long, so date and total identify an order; the full number has a copy button inside.

- **Order details:** three steps (placed, delivered, paid), items, total, address, and how to ask for help.
- **Wishlist:** the same product cards. **Addresses:** add and delete only, because the API cannot change one.
- **My reviews, profile and password:** short, simple forms.

---

## 8. Provider experience (Manager)

**Goal: finish today's work quickly.** Near-black side menu ⭐, grey page, white tables.

```
┌───────────┬────────────────────────────────────┐
│NEAR-BLACK │ [To deliver 14] [To collect 5]     │
│ Home      │ [Low stock 8]                      │
│▌Orders    │                                    │
│ Products  │ Client   Date      Total   Status  │
│ Coupons   │ Sara     31 Dec    2,150   …       │
│ Reviews   │ Omar     30 Dec      800   …       │
└───────────┴────────────────────────────────────┘
 yellow marks only the selected page
```

- **Home** shows what needs doing now: orders to deliver, payments to collect, low stock.
- **Orders** have tabs for each status and a date filter. There is no search field, because the API cannot search orders. The client's phone and address come first in the details.
- **No sales charts:** the API has no statistics. The numbers count work to do.
- **"Mark as delivered" and "Mark as paid"** ask for confirmation, showing the client and total, because they cannot be undone.
- **Product form:** details, price and stock, category, pictures, with a save bar that stays visible.
- **Categories, subcategories, brands and coupons** share one simple list and one short form, so learning one teaches all four.
- **Reviews** can be filtered by stars, and staff can delete one.

## 9. Admin experience

**Goal: full control, safely.** The manager's dashboard, plus:

- **Users**, with a label for each role.
- **Delete** for catalog items, always with a confirmation.
- **Clear warnings** with numbers, such as "12 products use this category". Deleting a user requires typing their name.
- **Role changes** explain the result before saving.
- Admins cannot delete themselves or change their own role; the reason is shown.

---

## 10. How the roles differ

| | Client | Manager | Admin |
|---|---|---|---|
| Question | "Is this right for me?" | "What needs doing?" | "Is this safe to change?" |
| Feel | Bright and lively | Calm and fast | Calm and careful |
| Main item | Product card | Orders table | Tables and warnings |
| Main button | Yellow | Near-black | Near-black; red to confirm a delete |
| Navigation | Yellow header, dark row | Dark side menu | Same, plus Users |
| Photos | Large | Small | Small |

**The same for everyone:** Cairo, the colours and their meaning, corners, spacing, icons, fields, status labels and messages.

---

## 11. Phones and Arabic

The store is designed for phones first; the dashboard for laptops first, but it works on phones.

| Area | On a phone |
|---|---|
| Header | Yellow: logo, language and cart, with search full width below |
| Bottom bar | Home, Categories, Cart, Account |
| Products | Two per row; rows slide sideways |
| Filters | A sheet from the bottom, with "Show 24 results" |
| Product page, cart, checkout | Price and yellow button fixed at the bottom, replacing the bottom bar |
| Dashboard | Menu behind a button; tables become cards |

Touch areas are at least 44 × 44. Nothing depends on hover.

**Arabic mirrors the whole layout**, including arrows, menus and sliding. Photos, digits, phone numbers and the logo stay as they are.

---

## 12. Is the design complete?

The first mockup showed 7 pages. Now every page of release 1 has a design:

| Area | Designed |
|---|---|
| Store | Home, product list, product, cart, checkout, confirmation |
| Client account | Orders, order details, wishlist, addresses, reviews, profile, password |
| Sign-in | Sign in, sign up, recover password |
| Dashboard | Home, orders and details; products, categories, subcategories, brands and coupons, each with a list and forms; reviews, profile, password |
| Admin only | Users: list and forms |
| Special pages | Not found, no permission, something went wrong, loading |
| States | Empty lists, form errors, confirmations, messages, out of stock, low stock, no reviews, deleted product |
| Views | Guest, client, manager and admin; English and Arabic; phone, tablet and computer |

**Not designed on purpose:** card payment and order cancellation, because the backend cannot do them yet.

---

## 13. Still needed

**From you**
1. Phone or WhatsApp number.
2. One banner photo, and a photo for each category (at least 600 × 600).

**From the backend, before adding real products**
- **Photos are cropped to 2000 × 1333 when uploaded** ([producService.js](../services/producService.js)), so tall products such as phones and bottles lose their top and bottom. **Transparent pictures also get a black background.** Fitting the whole photo on white solves both.
- **The password email still says "E-shop"** in two places: [authService.js](../services/authService.js) and [sendEmail.js](../utils/sendEmail.js). Both should say olea.
- **Extra photos can be saved in a different order** than they were chosen, because the same file adds each one when it finishes. With swiping, the order matters.
- Photos are saved in one large size only. A second, small size would make lists faster on phones.

Every other limit, with a recommendation, is in the [API-to-UI mapping](api-ui-mapping.md#4-limits-and-what-to-do-about-them).
