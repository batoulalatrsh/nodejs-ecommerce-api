# olea frontend

The website of the olea store. It is built with Next.js and JavaScript, and gets everything from the backend in the folder above.

## Start it

You need Node 22.13 or newer.

**1. Start the backend**, in the main folder:

```
npm run start:dev
```

**2. Start the website**, in a second terminal:

```
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000.

`npm install` is needed only the first time, or when packages change. If `.env.local` is missing, copy `.env.example` to `.env.local`. The number in `API_URL` must be the same as `PORT` in `config.env`. If they differ, the site says "We cannot reach the store".

**No backend running?** Use the fake one. Run `npm run fake-api`, put `API_URL=http://localhost:5055` in `.env.local`, and sign in with `sara@example.com`, `manager@example.com` or `admin@example.com`. The password is at the top of [tests/fake-api.js](tests/fake-api.js). Change the address back afterwards.

## Use a separate database for testing

The website can create, change and delete real things. So test on a separate database.

1. Open `config.env` in the main folder and find the line that starts with `DB_URL`.
2. Keep a copy of this line somewhere safe.
3. Change **only the database name**. It is the word after the last `/` and before the `?`:

   ```
   DB_URL=mongodb+srv://…@…mongodb.net/olea-test?…
                                       ^^^^^^^^^
   ```

4. Restart the backend. MongoDB makes the new database when the first thing is saved.

It starts empty: no products, categories or accounts. To go back, put the old name again.

**Making a manager and an admin.** Signing up always makes a client. Sign up with two accounts, open the test database in MongoDB Atlas or Compass, and in `users` change `role` to `manager` for one and `admin` for the other.

## Commands

| Command                | What it does                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run dev`          | Starts the website, and shows changes as you save                                                  |
| `npm run check`        | Lint, tests, build and browser tests. **Run it before saying "done"**                              |
| `npm run lint`         | Finds mistakes and wrong formatting                                                                |
| `npm run format`       | Fixes the formatting                                                                               |
| `npm test`             | The fast tests                                                                                     |
| `npm run test:browser` | Builds the site, then uses it like a visitor, on a computer and a phone size. Needs Microsoft Edge |

Tests use the fake backend, never your database.

While `npm run dev` is running, http://localhost:3000/dev/components shows every shared part. This page does not exist on the live site.

## Where things are

```
messages/          every text, in English and Arabic
tests/             the fake backend and the browser tests
src/
  proxy.js         runs before a page opens
  app/             the addresses of the site
  features/        one folder for each feature
  components/      shared parts, and the header, footer and menus
  lib/             the API, the token, who may open what
```

The rules are in [CLAUDE.md](../CLAUDE.md).

## How it works: follow one sign-in

You know the backend side: `POST /api/v1/auth/login` checks the password and sends a token. This is the other side.

**The main idea.** Next.js has two parts: code that runs in the **browser**, and code that runs on the **website's own server**. The browser never talks to your backend. It asks the website's server, and that server asks your backend.

```
browser   →   website's server   →   your backend
          ←                      ←
```

Files that start with `"use client"` also run in the browser. The others run only on the server.

**1. The page opens.** [app/(auth)/sign-in/page.jsx](<src/app/(auth)/sign-in/page.jsx>)
The folder name is the address: `sign-in` becomes `/sign-in`. Names in brackets, such as `(auth)`, are not part of it. The page checks that you are a guest, then shows the form.

**2. You press the button.** [features/auth/sign-in-form.jsx](src/features/auth/sign-in-form.jsx)
The form checks the fields with [schemas.js](src/features/auth/schemas.js). This is like your validators, but in the browser, so errors appear at once.

**3. The form calls an action.** [features/auth/actions.js](src/features/auth/actions.js)
`signIn()` looks like a normal function, but `"use server"` makes it run on the website's server. Think of it as a small controller.

**4. The action calls your backend.** [lib/api.js](src/lib/api.js)
Every request goes through this file. It adds the address and the token, waits 15 seconds at most, and turns your four error formats into one.

**5. The token is saved.** [lib/token.js](src/lib/token.js)
It goes into a cookie that scripts in the page **cannot read**. If someone puts a bad script in the page, it still cannot take the token.

**6. You go to the right page.** [lib/access.js](src/lib/access.js)
Clients go to the store, and staff go to the dashboard. If you came from a protected page, you go back to it. Addresses of other sites are refused.

**7. Later, you open a protected page.**
First [proxy.js](src/proxy.js) sends you to sign-in if there is no cookie. Then `requireAccess()` in [lib/session.js](src/lib/session.js) asks your backend who you are, like `protect` and `allowedTo` in your routes. If your backend refuses the token, the cookie is deleted and you sign in again.

**Your backend still decides everything.** The website hides pages to be helpful. Real protection is `protect` and `allowedTo`.
