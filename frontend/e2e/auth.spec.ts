import { test, expect } from "@playwright/test";

test("unauthenticated user is redirected to login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/login/);
});

test("login page shows validation errors", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /login|sign in/i }).click();
  await expect(page.getByText(/required|invalid/i).first()).toBeVisible();
});
