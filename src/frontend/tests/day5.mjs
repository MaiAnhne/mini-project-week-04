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
  page.setDefaultTimeout(Number(process.env.UI_TIMEOUT_MS || 20000));
  const errors = [];
  let categoryRequests = 0;
  page.on("request", request => {
    if (new URL(request.url()).pathname === "/api/categories") categoryRequests++;
  });
  page.on("pageerror", e => errors.push(e.message));
  const click = name => page.getByRole("button", { name, exact: true }).click();
  await page.goto(app + "/dashboard");
  await page.waitForURL("**/login");
  await page.locator("[name=username]").fill("tester");
  await page.locator("[name=password]").fill(process.env.DEFAULT_ADMIN_PASSWORD);
  const overview = page.waitForResponse(r => r.url().endsWith("/api/products/overview"));
  await page.locator("form button").click();
  const stats = await (await overview).json();
  assert.equal(stats.total, 300);
  assert.ok((await page.context().cookies()).some(c => c.name === "access" && c.httpOnly));
  await page.locator(".bars svg").first().waitFor();
  await page.locator(".stock-ring svg").first().waitFor();
  assert.deepEqual(await page.locator(".legend b").allTextContents(),
    [stats.total - stats.low - stats.empty, stats.low, stats.empty].map(String));
  assert.deepEqual(await page.locator(".bars li").allTextContents(),
    stats.top.map(p => p.name + " · " + p.stock + " đơn vị"));
  console.log("PASS JWT, SSR, Recharts");
  // Kiểm tra truy vấn phát sinh khi chọn một lát cắt trên biểu đồ.
  const filtered = page.waitForResponse(r => new URL(r.url()).searchParams.get("stock") === "low");
  const slice = page.locator(".stock-ring .recharts-pie-sector path").nth(1);
  await slice.scrollIntoViewIfNeeded();
  // Chọn một điểm nằm trong lát cắt vì tâm hình chữ nhật có thể nằm ngoài vành khuyên.
  const point = await slice.evaluate(path => {
    const box = path.getBoundingClientRect();
    for (let y = box.top; y < box.bottom; y += 2)
      for (let x = box.left; x < box.right; x += 2)
        if (document.elementFromPoint(x, y) === path) return { x, y };
  });
  assert.ok(point);
  await page.mouse.click(point.x, point.y);
  const rows = await (await filtered).json();
  assert.equal(rows.total, stats.low);
  assert.ok(rows.items.length && rows.items.every(p => p.stock > 0 && p.stock <= 5));
  await page.locator(".catalog tbody tr").first().waitFor();
  console.log("PASS stock filter");
  // Kiểm tra cả giao diện và số lần tải danh mục sau từng thao tác ghi.
  await click("Tổng quan");
  await page.locator(".stock-ring strong").waitFor();
  const initialRequests = categoryRequests;
  assert.ok(initialRequests > 0);
  await click("Thêm sản phẩm");
  for (const [key, value] of Object.entries({
    name: "Hàng kiểm thử", sku: "TEST-CRUD", price: "25000", stock: "8",
  })) {
    await page.locator("dialog [name=" + key + "]").fill(value);
  }
  await click("Lưu");
  await click("Sửa Hàng kiểm thử");
  await page.locator("dialog [name=name]").fill("Hàng đã sửa");
  await page.locator("dialog [name=stock]").fill("3");
  await click("Lưu");
  await page.waitForFunction(low =>
    Number(document.querySelectorAll(".legend b")[1]?.textContent) === low + 1, stats.low);
  page.once("dialog", dialog => dialog.accept());
  await click("Xóa Hàng đã sửa");
  await page.waitForFunction(total =>
    Number(document.querySelector(".stock-ring strong")?.textContent) === total, stats.total);
  await page.locator(".catalog tbody tr").first().waitFor();
  assert.equal(categoryRequests, initialRequests);
  console.log("PASS CRUD, updated chart, no redundant category requests");
  await click("Luồng dữ liệu");
  const diagram = page.locator('[role="img"] svg[id^="marketFlow"]');
  for (const [name, label] of [["Xác thực", "FastAPI"], ["Tồn kho","Recharts"], ["Đồng bộ","MongoDB"]]) {
    await click(name);
    await diagram.filter({hasText: label}).waitFor();
    console.log("PASS Mermaid", name);
  }
  await page.setViewportSize({width:390,height:844});
  await click("Đổi giao diện");
  await click("Tồn kho");
  await diagram.filter({hasText:"Recharts"}).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await click("Đăng xuất");
  await page.waitForURL("**/login");
  assert.deepEqual(errors, []);
  console.log("PASS mobile, dark mode, logout");
} finally {
  await browser.close();
}
