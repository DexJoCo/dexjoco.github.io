import { downloadSize } from "./src/scripts/core/download-size.js";
import { build } from "esbuild";
import { basename, extname } from "node:path";

export default function (config) {
  config.addPassthroughCopy("assets");
  config.addWatchTarget("src/styles/");
  config.addWatchTarget("src/scripts/");
  config.addWatchTarget("docs/research-with-dexjoco.json");
  config.addWatchTarget("src/research-logos.json");
  config.addWatchTarget("src/institutions.json");

  // Keep paths relative so the same output works on Pages and from file://.
  const bundles = {};
  config.on("eleventy.before", async () => {
    const result = await build({
      entryPoints: ["src/scripts/main.js", "src/styles/main.css",
        "src/scripts/benchmark.js", "src/styles/benchmark.css"],
      entryNames: "[name]-[hash]",
      outdir: "dist",
      external: ["assets/*"],
      bundle: true,
      minify: true,
      metafile: true,
      target: "es2022"
    });
    for (const [file, output] of Object.entries(result.metafile.outputs)) {
      const name = basename(output.entryPoint, extname(file));
      bundles[name + extname(file)] = basename(file);
    }
  });
  config.addFilter("downloadSize", ({ streams, sizes }, selectedOnly = false) => {
    const ids = streams.filter(stream => !selectedOnly || stream.selected).map(stream => stream.id);
    return downloadSize(sizes, ids);
  });
  config.addFilter("bundle", (extension, name = "main") => bundles[name + "." + extension]);
  return {
    dir: { input: "src", output: "dist", layouts: "_layouts" },
    templateFormats: ["njk"]
  };
}
