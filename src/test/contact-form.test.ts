import { describe, it, expect } from "vitest";
import { formatPhone, validateContactField } from "@/hooks/use-contact-form";

describe("formatPhone", () => {
  it("returns empty string when cleared", () => {
    expect(formatPhone("")).toBe("");
    expect(formatPhone("+-() ")).toBe("");
  });

  it("normalizes leading 8 to +7", () => {
    expect(formatPhone("89282619928")).toBe("+7 (928) 261-99-28");
  });

  it("prepends +7 when digits start with 9", () => {
    expect(formatPhone("9282619928")).toBe("+7 (928) 261-99-28");
  });

  it("truncates extra digits beyond 11", () => {
    expect(formatPhone("792826199281234")).toBe("+7 (928) 261-99-28");
  });
});

describe("validateContactField", () => {
  it("validates name length", () => {
    expect(validateContactField("name", "А")).toBe("Введите имя");
    expect(validateContactField("name", "Анна")).toBeUndefined();
    expect(validateContactField("name", "")).toBeUndefined();
  });

  it("validates phone digits count", () => {
    expect(validateContactField("phone", "+7 (928)")).toBe("Введите корректный телефон");
    expect(validateContactField("phone", "+7 (928) 261-99-28")).toBeUndefined();
    expect(validateContactField("phone", "")).toBeUndefined();
  });

  it("validates email format", () => {
    expect(validateContactField("email", "bad-email")).toBe("Введите корректный email");
    expect(validateContactField("email", "parent@slp23.ru")).toBeUndefined();
    expect(validateContactField("email", "")).toBeUndefined();
  });
});
