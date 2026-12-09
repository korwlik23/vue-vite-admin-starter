import { describe, expect, it } from "vitest";

import { APIError, errorFromResponse, safeError } from "@/shared/api/errors";

describe("U4", () => {
  it("maps the stable API problem shape to a typed UX error", async () => {
    const error = await errorFromResponse(
      new Response(
        JSON.stringify({
          code: "validation_failed",
          message: "Please review the form.",
          fields: { email: ["invalid"] },
          request_id: "request-id",
        }),
        {
          status: 422,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    expect(error).toBeInstanceOf(APIError);
    expect(error.code).toBe("validation_failed");
    expect(error.fields.email).toEqual(["invalid"]);
    expect(error.requestID).toBe("request-id");
  });

  it("unwraps the ErrorEnvelope the API actually sends", async () => {
    const error = await errorFromResponse(
      new Response(
        JSON.stringify({
          error: {
            code: "csrf_invalid",
            message: "The CSRF token is missing or invalid.",
            fields: { value: ["too long"] },
            request_id: "request-id",
          },
        }),
        { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } },
      ),
    );

    expect(error.code).toBe("csrf_invalid");
    expect(error.message).toBe("The CSRF token is missing or invalid.");
    expect(error.fields.value).toEqual(["too long"]);
    expect(error.requestID).toBe("request-id");
  });

  it("does not expose unknown internal failure details", () => {
    const error = safeError(new Error("database password leaked here"));

    expect(error.message).toBe("Something went wrong. Please try again.");
    expect(error.message).not.toContain("database");
  });
});

describe("whenForbidden", () => {
  it("turns only a 403 into the fallback", async () => {
    const { APIError, whenForbidden } = await import("@/shared/api/errors");
    const forbidden = new APIError({ code: "permission_denied", message: "x", status: 403 });
    const broken = new APIError({ code: "internal", message: "x", status: 500 });
    await expect(Promise.reject(forbidden).catch(whenForbidden("none"))).resolves.toBe("none");
    await expect(Promise.reject(broken).catch(whenForbidden("none"))).rejects.toBe(broken);
  });
});
