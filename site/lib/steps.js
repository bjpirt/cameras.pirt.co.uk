// In camera guides, photos directly followed by a numbered list are set beside it,
// so each step can be read next to its picture.

const PHOTO = /\.(?:jpe?g|png|webp|avif)$/i;
const GUIDE_PAGE = /\/in-depth-guides\/[^/]+\/./;

function isPhoto(tokens, index) {
  const [open, inline, close] = tokens.slice(index, index + 3);
  if (open?.type !== "paragraph_open" || open.level !== 0 || close?.type !== "paragraph_close") return false;
  const children = inline.children || [];
  return children.length === 1 && children[0].type === "image" && PHOTO.test(children[0].attrGet("src"));
}

export function stepsPlugin(md) {
  md.core.ruler.push("photo_steps", (state) => {
    if (!GUIDE_PAGE.test(state.env?.page?.inputPath ?? "")) return;
    const html = (content) => Object.assign(new state.Token("html_block", "", 0), { content });
    const { tokens } = state;
    const output = [];
    for (let i = 0; i < tokens.length; ) {
      let list = i;
      while (isPhoto(tokens, list)) list += 3;
      if (list === i || tokens[list]?.type !== "ordered_list_open") {
        const next = Math.max(list, i + 1);
        output.push(...tokens.slice(i, next));
        i = next;
        continue;
      }
      let end = list;
      while (tokens[end].type !== "ordered_list_close" || tokens[end].level !== 0) end++;
      output.push(html('<div class="step"><div class="step-photos">\n'), ...tokens.slice(i, list));
      output.push(html("</div>\n"), ...tokens.slice(list, end + 1), html("</div>\n"));
      i = end + 1;
    }
    state.tokens = output;
  });
}
