import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
try {
  const app = "http://127.0.0.1:" + process.argv[2];
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
  });
  page.setDefaultTimeout(10000);
  const errors = [],
    offsets = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (
      url.pathname === "/api/users/all" &&
      !url.searchParams.has("q") &&
      !url.searchParams.has("role") &&
      !url.searchParams.has("active")
    )
      offsets.push(Number(url.searchParams.get("skip")));
  });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const visible = (text) =>
    page.getByText(text, { exact: true }).first().waitFor();
  const users = page.locator(".userEntry");
  await page.goto(app + "/login");
  await page.locator("[name=username]").fill("tester");
  await page
    .locator("[name=password]")
    .fill(process.env.DEFAULT_ADMIN_PASSWORD);
  await page.locator("form button").click();
  await visible("300");
  await page.locator(".catalog tbody tr").first().waitFor();
  assert.equal(await page.locator(".catalog tbody tr").count(), 10);
  const before = await page.locator(".product b").first().innerText();
  await click("Trang sau");
  await page.waitForFunction(
    (name) => document.querySelector(".product b")?.innerText !== name,
    before,
  );
  await visible("300");
  await page.getByLabel("Tìm sản phẩm").fill("Cá hồi");
  await page.waitForFunction(
    () => document.querySelectorAll(".product").length === 2,
  );
  console.log("PASS products: 300 total, page size 10, search 2");
  await click("Người dùng");
  await visible("Đã tải 20 tài khoản");
  const scroll = page.locator(".accountScroll");
  const start = Date.now();
  for (let i = 20; i <= 1000; i += 20) {
    await scroll.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await visible("Đã tải " + Math.min(i + 20, 1001) + " tài khoản");
  }
  await scroll.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await visible("@tester");
  await visible("Đã hiển thị hết danh sách.");
  assert.deepEqual(
    offsets,
    Array.from({ length: 51 }, (_, i) => i * 20),
  );
  await scroll.evaluate((el) => (el.scrollTop = el.scrollHeight / 2));
  await page.waitForTimeout(180);
  const count = await users.count();
  assert(count > 0 && count < 30);
  console.log(
    "PASS scroll: 51 pages, 1001 accounts, DOM rows",
    count,
    "elapsed_ms",
    Date.now() - start,
  );
  // So sánh cùng mẫu hàng ở hai kích thước DOM trong trang kiểm thử.
  const results = await page.evaluate((n) => {
    const sample = document.querySelector(".userEntry");
    const test = document.createElement("div");
    test.style.cssText =
      "position:absolute;visibility:hidden;width:900px;top:0";
    document.body.append(test);
    const measure = (size) => {
      const t = performance.now();
      test.replaceChildren(
        ...Array.from({ length: size }, () => sample.cloneNode(true)),
      );
      test.lastElementChild.getBoundingClientRect();
      return performance.now() - t;
    };
    const values = [n, 1001].map(
      (size) =>
        Array.from({ length: 5 }, () => measure(size)).sort((a, b) => a - b)[2],
    );
    test.remove();
    return values;
  }, count);
  console.log(
    "DOM clone and layout median_ms (virtual sample, full sample)",
    results,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Lọc vai trò").selectOption("staff");
  await page.getByLabel("Lọc trạng thái").selectOption("false");
  await page.getByLabel("Tìm người dùng").fill("demo0015");
  await visible("@demo0015");
  await visible("Đã tải 1 tài khoản");
  assert.equal(await users.count(), 1);
  assert.equal(await users.first().evaluate((el) => el.offsetHeight), 132);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await users.first().getByText("Đã khóa").waitFor();
  await page.getByLabel("Tìm người dùng").fill("absent");
  await visible("Không tìm thấy tài khoản phù hợp.");
  await page.route(
    "**/api/users/all?**",
    (route) => route.fulfill({ status: 503, body: "{}" }),
    { times: 1 },
  );
  await page.getByLabel("Tìm người dùng").fill("demo0030");
  await click("Thử lại");
  await visible("@demo0030");
  await click("Đăng xuất");
  await page.waitForURL("**/login");
  assert.deepEqual(errors, []);
  console.log(
    "PASS mobile cards, combined filters, empty state, retry, logout",
  );
} finally {
  await browser.close();
}
