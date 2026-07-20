import { describe, it, expect } from "vitest";
import { leadCreateSchema, indianPhoneSchema } from "./schemas";

describe("indianPhoneSchema", () => {
  it("accepts valid 10-digit Indian numbers starting 6-9", () => {
    expect(indianPhoneSchema.safeParse("9876543210").success).toBe(true);
    expect(indianPhoneSchema.safeParse("6123456789").success).toBe(true);
  });

  it("rejects numbers starting 0-5, wrong length, or non-numeric", () => {
    expect(indianPhoneSchema.safeParse("5876543210").success).toBe(false);
    expect(indianPhoneSchema.safeParse("98765432").success).toBe(false);
    expect(indianPhoneSchema.safeParse("98765432ab").success).toBe(false);
  });
});

describe("leadCreateSchema", () => {
  it("accepts a minimal valid enquiry lead", () => {
    const result = leadCreateSchema.safeParse({
      name: "Sanjay Verma",
      phone: "9812345670",
      email: "",
      message: "Interested",
      source: "ENQUIRY",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a lead with an empty name", () => {
    const result = leadCreateSchema.safeParse({
      name: "S",
      source: "ENQUIRY",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid phone number when provided", () => {
    const result = leadCreateSchema.safeParse({
      name: "Sanjay Verma",
      phone: "12345",
      source: "MANUAL",
    });
    expect(result.success).toBe(false);
  });
});
