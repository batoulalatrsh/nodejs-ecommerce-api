import { describe, expect, it } from "vitest";
import {
  codeSchema,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
} from "./schemas";

// The first error key of each field
const errors = (schema, values) => {
  const result = schema.safeParse(values);
  if (result.success) return {};
  const keys = {};
  for (const { path, message } of result.error.issues) keys[path] ??= message;
  return keys;
};
const person = {
  name: "Sara",
  email: "sara@example.com",
  password: "secret1",
  passwordConfirm: "secret1",
};

describe("sign up", () => {
  it("accepts a good form, and cleans the email", () => {
    const values = { ...person, email: "  Sara@Example.COM " };
    expect(signUpSchema.parse(values).email).toBe("sara@example.com");
  });

  it.each([
    [{ name: " S " }, { name: "tooShort2" }],
    [{ email: "sara@" }, { email: "email" }],
    [{ email: "" }, { email: "email" }],
    [{ password: "12345", passwordConfirm: "12345" }, { password: "password" }],
    [
      { password: "secret$1", passwordConfirm: "secret$1" },
      { password: "dollar" },
    ],
    [{ passwordConfirm: "other" }, { passwordConfirm: "passwordsDiffer" }],
  ])("%j", (change, expected) => {
    expect(errors(signUpSchema, { ...person, ...change })).toEqual(expected);
  });
});

describe("sign in", () => {
  it("asks for both fields", () => {
    expect(errors(signInSchema, { email: "", password: "" })).toEqual({
      email: "email",
      password: "required",
    });
  });

  it("accepts any password, because old ones may be different", () => {
    const values = { email: "sara@example.com", password: "a$b" };
    expect(errors(signInSchema, values)).toEqual({});
  });
});

describe("recover password", () => {
  it.each(["12345", "1234567", "12a456", ""])("refuses the code %j", (code) => {
    expect(errors(codeSchema, { code })).toEqual({ code: "code" });
  });

  it("accepts 6 digits, and a new password written twice", () => {
    expect(errors(codeSchema, { code: " 123456 " })).toEqual({});
    const values = { newPassword: "secret1", passwordConfirm: "secret2" };
    expect(errors(newPasswordSchema, values)).toEqual({
      passwordConfirm: "passwordsDiffer",
    });
  });
});
