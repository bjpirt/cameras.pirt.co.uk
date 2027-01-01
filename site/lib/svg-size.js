import fs from "node:fs";

// Gives SVG diagrams the size they were drawn at, so a simple one isn't stretched to
// the full width of the page and the text below doesn't move as it loads.
export function svgSizePlugin(md, { inputDir }) {
  md.core.ruler.push("svg_size", (state) => {
    for (const { children } of state.tokens) {
      for (const token of children ?? []) {
        const src = token.type === "image" ? token.attrGet("src") : null;
        if (!src?.startsWith("/") || !src.endsWith(".svg")) continue;
        const file = `${inputDir}${decodeURI(src)}`;
        const size = fs.existsSync(file) && fs.readFileSync(file, "utf8").match(/\bviewBox="[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/);
        if (!size) continue;
        token.attrSet("width", Math.round(size[1]));
        token.attrSet("height", Math.round(size[2]));
      }
    }
  });
}
