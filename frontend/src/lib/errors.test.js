import { describe, expect, it } from "vitest";
import { ApiError, failure, optional, readError } from "./errors";

const json = JSON.stringify;

describe("readError understands the four error formats", () => {
  it("1. refused fields: keeps the first message of each", () => {
    const error = readError(
      400,
      json({
        errors: [
          { type: "field", path: "email", msg: "Email is required" },
          { type: "field", path: "email", msg: "Invalid email address" },
          { type: "field", path: "name", msg: "Too short name" },
        ],
      }),
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.fields).toEqual({
      email: "Email is required",
      name: "Too short name",
    });
  });

  it("2. an error of the application", () => {
    const text = json({ status: "Fail", message: "No document for this id" });
    const error = readError(404, text);
    expect(error).toMatchObject({
      status: 404,
      message: "No document for this id",
      fields: {},
    });
  });

  it("3. a body that is too large, where status is a number", () => {
    const text = json({ status: 413, message: "request entity too large" });
    expect(readError(413, text)).toMatchObject({
      status: 413,
      message: "request entity too large",
    });
  });

  it("4. plain text from the rate limiter", () => {
    expect(readError(429, "Too many acounts")).toMatchObject({
      status: 429,
      message: "Too many acounts",
    });
  });

  it("survives an empty answer and a page of a proxy", () => {
    expect(readError(502, "").status).toBe(502);
    expect(readError(502, "<html>").status).toBe(502);
    expect(readError(500, "null").status).toBe(500);
  });
});

describe("failure gives a form our own text", () => {
  it.each([
    [0, "connection"],
    [403, "noPermission"],
    [404, "notFound"],
    [409, "alreadyExists"],
    [429, "tooManyTries"],
    [500, "general"],
  ])("status %i", (status, key) => {
    expect(failure(new ApiError(status)).error).toBe(key);
  });

  it("lets an action choose another text", () => {
    const error = new ApiError(401);
    expect(failure(error, { 401: "wrongEmailOrPassword" }).error).toBe(
      "wrongEmailOrPassword",
    );
  });

  it("puts known and unknown messages under their fields", () => {
    const error = new ApiError(400, "", {
      email: "E-mail already exist",
      phone: "Something new",
    });
    expect(failure(error).fields).toEqual({
      email: "emailUsed",
      phone: "checkField",
    });
  });

  it("does not hide redirects and mistakes in our code", () => {
    expect(() => failure(new TypeError("mistake"))).toThrow("mistake");
  });
});

describe("optional", () => {
  it("replaces a failed request, but not a mistake in our code", async () => {
    await expect(optional(Promise.resolve([1]), [])).resolves.toEqual([1]);
    await expect(optional(Promise.reject(new ApiError(0)), []))
      .resolves //
      .toEqual([]);
    await expect(optional(Promise.reject(new TypeError("x"))))
      .rejects //
      .toThrow("x");
  });
});
