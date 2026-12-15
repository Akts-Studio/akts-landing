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
