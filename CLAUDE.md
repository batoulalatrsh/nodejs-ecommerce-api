# olea

An online store. The backend (Express 5, Mongoose 9) is in this folder; the frontend (Next.js 16, **JavaScript**) is in `frontend/`.

## Before saying a frontend task is done

```
cd frontend
npm run check
```

It runs **lint, tests, build and browser tests**. All must pass. Then compare the page with `design/olea-mockup.html` at 390, 820 and 1240 wide, in English and Arabic. If something was not checked, say so.

In a new worktree, run `npm ci` in `frontend/` first. When two sessions test at the same time, give each its own ports: `TEST_PORT=3201 FAKE_API_PORT=5056 npm run check`.

## Never

- **Change the backend's style.** It is the owner's first project. Fix only what was asked, in the way the code is already written, and ask before touching backend files for a frontend task.
- Open or change `config.env` or `frontend/.env.local`, or print secrets.
- Test with the real database or the live site. `npm run check` uses `frontend/tests/fake-api.js`.
- Commit or publish `design/olea-mockup.html` or its photos.
- Add or update a package, push, or open a pull request without asking.

## Read first

| Question | File |
|---|---|
| What does the API send, and how does it fail? | `docs/api.md` |
| What does each part of a page read and show? | `docs/api-ui-mapping.md` |
| Addresses, and who may open them | `docs/information-architecture.md` |
| What happens step by step | `docs/user-flows.md` |
| How it looks | `docs/design-direction.md`, `design/README.md` |
| How this version of Next.js works | `frontend/node_modules/next/dist/docs/`. It differs from older versions |

When two disagree, the order in `design/README.md` decides.

## Folders in `frontend/src`

| Folder | What goes there |
|---|---|
| `app/` | Addresses only. A page checks access, reads data, and shows parts from `features/` |
| `features/<name>/` | One feature: `actions.js`, `schemas.js`, its components and tests |
| `components/ui/` | Shared parts: button, field, select, dialog, notice, state… |
| `components/layout/` | Header, footer, menus, page frames |
| `lib/` | The API, the token, access, languages, prices and dates |

**A feature never imports another feature.** Lint stops it. Move shared code to `components/` or `lib/`. Files are named `like-this.jsx`; use `.js` when there is no markup.

**`features/catalog` will be the example to copy.** Until it exists, follow `features/auth`.

## Libraries

Tailwind CSS 4, next-intl, Radix (`radix-ui`), react-hook-form with zod, lucide-react, Vitest, Playwright. Use these before proposing another.

## Calling the API

- **Only through `api()` in `lib/api.js`, and only on the server.** The browser never gets the token or the API's address.
- Read in Server Components. Send with Server Actions in the feature's `actions.js`.
- An action returns nothing when it worked, or `failure(error)`. It never returns the API's message: that is English only.
- A new API message for a field gets its own line in `fieldErrorKeys` in `lib/errors.js`.
- `signedIn: true` sends the token. A 401 then ends the session by itself.
- Wrap a request in `optional()` when the page is still useful without it.
- After changing something Next.js keeps, such as categories, call `updateTag()`.

## Pages

- The first line of every page that is not public: `const user = await requireAccess("/its/[route]")`. A test fails if it is missing.
- Who may open what is in **one** table: `lib/access.js`.
- Every page needs its loading, empty and error states.
- Forms use `useActionForm` from `components/ui/form.jsx`.

## Languages

- All text is in `messages/en.json` **and** `messages/ar.json`. A test fails if one is missing. Only `/dev/components` is not translated.
- Write plain, short text. Numbers use the digits 0–9 in both languages.
- Use `start` and `end`, never `left` and `right`: `ms-2`, `pe-4`, `text-start`. The `flip` class turns arrows around.
- Put names from the database inside `<bdi>`.

## Design

- **Yellow is for the header and buying buttons only.** Main buttons are near-black. The page you are on is yellow in the dashboard menu.
- 600 is the heaviest weight.
- Use the values in `app/globals.css`. Other Tailwind colours and sizes are switched off.
- Use our `Select`, never the browser's own list.
- Show only what the API returns. No invented numbers.
- A new shared part goes on `/dev/components` in every state.

## Backend

`npm run start:dev` starts it on the `PORT` in `config.env`: 8000 on the owner's computer. `nodemon.json` keeps frontend saves from restarting it.
