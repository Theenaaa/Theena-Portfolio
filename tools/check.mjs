// Smoke test the extracted folder without installing a package or opening a public port.
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { makeServer } from "./preview.mjs";

const site = new URL("../site/", import.meta.url);
const read = (name) => readFile(new URL(name, site), "utf8");
const html = await read("index.html");
const css = await read("pavilion.css");
const files = new Set(["index.html", "drive.jpg", "pull.jpg"]);
for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (link.startsWith("#")) {
    assert.ok(html.includes('id="' + link.slice(1) + '"'), "Missing page anchor " + link);
  } else if (!/^[a-z]+:/i.test(link)) files.add(link);
}
for (const [, file] of css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) files.add(file);
const server = makeServer().listen(0, "127.0.0.1");
await once(server, "listening");
const address = "http://127.0.0.1:" + server.address().port + "/";
try {
  assert.equal(await (await fetch(address)).text(), html);
  for (const file of files) {
    const response = await fetch(address + file, { method: "HEAD" });
    assert.equal(response.status, 200, "Missing " + file);
    assert.ok(Number(response.headers.get("content-length")) > 0, "Empty " + file);
  }
  console.log("OK – page, internal links, style, scripts, artwork, fonts and résumé");
  for (const clip of ["walk", "drive", "pull"]) {
    for (const type of ["mp4", "webm"]) {
      const file = clip + "." + type;
      const expected = await readFile(new URL(file, site));
      const response = await fetch(address + file, { headers: { Range: "bytes=0-511" } });
      assert.equal(response.status, 206, file);
      assert.equal(response.headers.get("content-type"), "video/" + type);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), expected.subarray(0, 512));
      assert.ok(expected.length > 100000, file + " is incomplete");
    }
    console.log("OK – " + clip + " in MP4 and WebM");
  }
  assert.equal((await fetch(address + "package.json")).status, 404);
  console.log("OK – preview is limited to the site folder");
} finally {
  server.close();
  server.closeAllConnections?.();
}
