// A small copy of the backend for tests, written from docs/api.md.
// It keeps everything in memory, so tests never touch the real database.
//   npm run fake-api        then set API_URL=http://localhost:5055 to try it
import { createServer } from "node:http";

export const port = Number(process.env.FAKE_API_PORT) || 5055;
export const password = "secret123";
export const code = "123456";

const users = [
  { _id: "u1", name: "Sara Ahmed", email: "sara@example.com", role: "user" },
  {
    _id: "u2",
    name: "Omar Ali",
    email: "manager@example.com",
    role: "manager",
  },
  { _id: "u3", name: "Laila Samir", email: "admin@example.com", role: "admin" },
].map((user) => ({ ...user, password, wishList: [], active: true }));

const names = [
  "Appliances",
  "Baby",
  "Bags",
  "Beauty",
  "Home and kitchen",
  "Kids",
  "Men's fashion",
  "Phones and accessories",
  "Sports",
  "TVs",
  "Women's fashion",
];
const categories = names.map((name, i) => ({ _id: `c${i}`, name }));
const subcategories = categories.flatMap(({ _id, name }) => [
  { _id: `${_id}a`, name: `${name} one`, category: _id },
  { _id: `${_id}b`, name: `${name} two`, category: _id },
]);

const cart = { cartItems: [{ quantity: 1 }, { quantity: 1 }] };
const codes = new Map(); // email => "sent" or "checked"
const tries = new Map(); // email => number
const refused = new Set(); // tokens the API refuses
const silent = new Set(); // tokens that get no answer

const base64 = (value) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");
let tokens = 0;
const tokenOf = (user) => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return `${base64({ alg: "none" })}.${base64({ userId: user._id, exp, n: ++tokens })}.test`;
};
const publicUser = (user) => ({ ...user, password: undefined });
const list = (data) => ({
  results: data.length,
  page: { currentPage: 1, limit: 50, numberOfPages: 1 },
  data,
});

// The error formats of the API
const fail = (status, message) => [status, { status: "Fail", message }];
const refuse = (path, msg) => [
  400,
  { errors: [{ type: "field", msg, path, location: "body" }] },
];
const tooMany = (email) => {
  tries.set(email, (tries.get(email) || 0) + 1);
  return tries.get(email) > 5;
};
const plainText = [429, "Too many acounts created from yhis IP"];

const open = {
  "GET /categories": () => [200, list(categories)],
  "GET /subcategories": () => [200, list(subcategories)],

  "POST /auth/login": ({ email, password: typed }) => {
    if (typed.length < 6) {
      return refuse("password", "Password must be at least 6 characters");
    }
    const user = users.find((u) => u.email === email && u.password === typed);
    if (!user) return fail(401, "Incorrect email or password");
    return [200, { data: publicUser(user), token: tokenOf(user) }];
  },

  "POST /auth/signup": (body) => {
    const { name, email, password: typed, passwordConfirm } = body;
    if (users.some((user) => user.email === email)) {
      return refuse("email", "E-mail already exist");
    }
    if (typed !== passwordConfirm) {
      return refuse("password", "Password Confirmation incorrect");
    }
    const user = { _id: `u${users.length + 1}`, name, email, role: "user" };
    users.push({ ...user, password: typed, wishList: [], isNew: true });
    return [201, { data: user, token: tokenOf(user) }];
  },

  "POST /auth/forgotPassword": ({ email }) => {
    if (!users.some((user) => user.email === email)) {
      return fail(404, `There is no user for this email ${email}`);
    }
    codes.set(email, "sent");
    return [200, { status: "Success", message: "Reset code sent to email." }];
  },

  "POST /auth/verifyResetCode": ({ email, code: typed }) => {
    if (tooMany(email)) return plainText;
    if (!codes.has(email) || typed !== code) {
      return fail(404, "Reset code invalid or expired");
    }
    codes.set(email, "checked");
    return [200, { status: "Success" }];
  },

  "PUT /auth/resetPassword": ({ email, newPassword }) => {
    if (codes.get(email) !== "checked") {
      return fail(400, `Reset code is not verified ${email}`);
    }
    codes.delete(email);
    const user = users.find((u) => u.email === email);
    user.password = newPassword;
    return [200, { token: tokenOf(user) }];
  },
};

const signedIn = {
  "GET /users/getMe": (user) => [200, { data: publicUser(user) }],
  "GET /cart": (user) =>
    user.isNew
      ? fail(404, `There is no cart for this user id: ${user._id}`)
      : [200, { numberOfCartItems: 2, data: cart }],
};

// Used by the tests only: make the API refuse a token, or stop answering it
const controls = {
  "POST /refuse": ({ token }) => refused.add(token),
  "POST /silence": ({ token }) => silent.add(token),
  "POST /answer": ({ token }) => silent.delete(token),
};

const server = createServer(async (request, response) => {
  let text = "";
  for await (const part of request) text += part;
  const body = text ? JSON.parse(text) : {};
  const path = request.url.split("?")[0].replace("/api/v1", "");
  const name = `${request.method} ${path}`;
  const token = request.headers.authorization?.split(" ")[1];

  const send = (status, answer) => {
    const isText = typeof answer === "string";
    response.writeHead(status, {
      "Content-Type": isText ? "text/html" : "application/json",
    });
    response.end(isText ? answer : JSON.stringify(answer));
  };

  if (controls[name]) {
    controls[name](body);
    return send(200, {});
  }
  // No answer: for a silenced token, or for this email
  if (silent.has(token) || body.email === "offline@example.com") {
    return request.socket.destroy();
  }
  if (open[name]) return send(...open[name](body));
  if (!signedIn[name]) return send(...fail(400, "Can not find this route"));

  const user = token && userOf(token);
  if (!user || refused.has(token)) {
    return send(...fail(401, "Invalid token, please login again"));
  }
  return send(...signedIn[name](user));
});

function userOf(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url"));
    return users.find((user) => user._id === payload.userId);
  } catch {
    return null;
  }
}

// Start only when run directly, not when a test reads the values above
if (process.argv[1]?.endsWith("fake-api.js")) {
  server.listen(port, () => console.log(`Fake API on port ${port}`));
}
