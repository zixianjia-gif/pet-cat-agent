import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the PET_cat_sinopec workspace", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /PET_cat_sinopec/);
  assert.match(html, /让下一组实验/);
  assert.match(html, /演示数据/);
  assert.doesNotMatch(html, /Your site is taking shape/);
});

test("keeps core safety and provenance interactions in source", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /禁用元素未检出/);
  assert.match(page, /人工已验证/);
  assert.match(page, /审批并生成 SOP/);
  assert.match(page, /运行质控检查/);
});
