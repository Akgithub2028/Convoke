import { describe, expect, it, vi } from "vitest"
import { formatEventDates } from "../../src/components/submit/form-logic"

describe("public form date formatting", () => {
  it("normalizes ICU-specific spacing in a date range", () => {
    const range = vi
      .spyOn(Intl.DateTimeFormat.prototype, "formatRange")
      .mockReturnValue("October 12\u2009–\u200913, 2026")
    try {
      expect(
        formatEventDates(Date.UTC(2026, 9, 12), Date.UTC(2026, 9, 13), "UTC"),
      ).toBe("October 12 – 13, 2026")
    } finally {
      range.mockRestore()
    }
  })
})
