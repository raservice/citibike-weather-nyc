import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

describe("middleware", () => {
  it("allows app routes through without any auth gate", () => {
    const request = new NextRequest("http://localhost/dashboard");
    const response = middleware(request);

    expect(response.status).toBe(200);
  });
});
