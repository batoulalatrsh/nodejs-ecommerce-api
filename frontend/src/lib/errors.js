// @desc One error for every way the API can fail
//   status: the HTTP status, or 0 when the API did not answer
//   fields: { fieldName: "API message" }, when the API refused some fields
export class ApiError extends Error {
  constructor(status, message = "", fields = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

// @desc Turn the four error formats in docs/api.md into one ApiError
export function readError(status, text) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    // The rate limiter answers with plain text
    return new ApiError(status, text);
  }

  // Refused fields: keep the first message of each field
  if (Array.isArray(body?.errors)) {
    const fields = {};
    for (const { path, msg } of body.errors) {
      if (path && !fields[path]) fields[path] = msg;
    }
    return new ApiError(status, "", fields);
  }

  return new ApiError(status, body?.message);
}

// Messages are English only, so we show our own text in both languages.
// These are keys in messages/*.json, under "errors"
const errorKeys = {
  0: "connection",
  403: "noPermission",
  404: "notFound",
  409: "alreadyExists",
  429: "tooManyTries",
};

const fieldErrorKeys = {
  "E-mail already exist": "emailUsed",
  "Invalid email address": "email",
  "Too short name": "tooShort2",
  "Password must be at least 6 characters": "password",
  "Password Confirmation incorrect": "passwordsDiffer",
};

// @desc What an action returns to its form when the API refuses
//   keys: other text for a status, such as { 401: "wrongEmailOrPassword" }
export function failure(error, keys = {}) {
  // Not from the API: a redirect or a mistake in our code
  if (!(error instanceof ApiError)) throw error;

  const fields = {};
  for (const [name, message] of Object.entries(error.fields)) {
    fields[name] = fieldErrorKeys[message] || "checkField";
  }

  return {
    error: keys[error.status] || errorKeys[error.status] || "general",
    fields,
  };
}

// @desc For a part of a page that may be missing: the page still opens without it
export async function optional(request, otherwise = null) {
  try {
    return await request;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return otherwise;
  }
}
