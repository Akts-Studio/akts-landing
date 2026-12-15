import { build } from "esbuild";
await build({
  entryPoints: ["orbit/client.js"],
  outfile: "dist/yorunge/play.js",
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
});
await build({
  entryPoints: ["orbit/server.mjs"],
  outfile: "dist/yorunge/relay.cjs",
  bundle: true,
  platform: "node",
  target: "node20",
  format: "cjs",
});

// A cached client must match the room protocol on every new page load.
const { createHash } = await import("node:crypto");
const { readFile, writeFile } = await import("node:fs/promises");
const page = "dist/yorunge/index.html";
let html = await readFile(page, "utf8");
for (const asset of ["play.js", "style.css"]) {
  const hash = createHash("sha256")
    .update(await readFile("dist/yorunge/" + asset))
    .digest("hex")
    .slice(0, 12);
  const reference = new RegExp('"' + asset.replace(".", "[.]") + '(?:[?]v=[a-f0-9]+)?"');
  if (!reference.test(html)) throw new Error("Missing game asset " + asset);
  html = html.replace(reference, '"' + asset + "?v=" + hash + '"');
}
await writeFile(page, html);
