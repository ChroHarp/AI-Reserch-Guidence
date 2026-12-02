const layouts = new Set(["T1", "T2", "T3", "T4", "T5", "T6"]);
const toolLabels = {
  "💬": ["fast", "💬 一般／快速模型"],
  "🧠": ["reason", "🧠 高階推理模型"],
  "🤖": ["agent", "🤖 需 Agent 協助"]
};

export const modules = [
  "趨勢、三層架構與研究地基",
  "研究問題、原型與高階提問",
  "跨領域查證",
  "使用邊界與歷程評量"
];

function splitParts(line) {
  return line.split(" | ").map(part => part.trim());
}

export function parseSlides(markdown) {
  const pages = markdown.trim().split(/^---[\t ]*\r?$/m);
  let minute = 0;

  return pages.map((page, index) => {
    const [heading, ...lines] = page.trim().split(/\r?\n/);
    const slide = { id: "P" + String(index + 1).padStart(2, "0"), items: [], images: [], logos: [] };

    for (const line of lines) {
      if (line.startsWith("- ")) {
        const [label, ...rest] = splitParts(line.slice(2));
        slide.items.push({ label, detail: rest[0] || "", extra: rest[1] || "", bullets: [] });
        continue;
      }
      const subBullet = line.match(/^\s+\*\s+(.*)$/);
      if (subBullet && slide.items.length) {
        slide.items[slide.items.length - 1].bullets.push(subBullet[1].trim());
        continue;
      }
      const field = line.match(/^(module|duration|layout|badge|skip|reveal|prompt|notes|caption|image|logo|link|source|variant|embed|blend|qr):\s*(.*)$/);
      if (!field) continue;
      const [, key, value] = field;
      if (key === "image" || key === "logo") {
        const [src, alt = ""] = splitParts(value);
        slide[key === "image" ? "images" : "logos"].push([src, alt]);
      } else {
        slide[key] = value.trim();
      }
    }

    slide.title = heading.replace(/^#\s+/, "");
    slide.module = Number(slide.module);
    slide.duration = Number(slide.duration);
    slide.reveal = slide.reveal === "true";
    slide.blend = slide.blend === "true";
    slide.badges = [...(slide.badge || "")].filter(symbol => toolLabels[symbol]);
    const needsItems = slide.variant !== "full-bleed" && slide.variant !== "notion-hub";
    if (!heading.startsWith("# ") || !slide.title || !layouts.has(slide.layout)
      || !modules[slide.module - 1] || !Number.isInteger(slide.duration) || slide.duration < 1
      || (needsItems && !slide.items.length) || !slide.notes || (slide.layout === "T4" && !slide.prompt)) {
      throw new Error("請檢查文稿 " + slide.id + " 的標題、配時或欄位");
    }
    return slide;
  }).filter(slide => slide.skip !== "true").map((slide, index, all) => {
    slide.id = "P" + String(index + 1).padStart(2, "0");
    if (index > 0 && slide.module === 3 && all[index - 1].module === 2) minute += 10;
    slide.start = minute;
    minute += slide.duration;
    slide.end = minute;
    return slide;
  });
}

export function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export function badges(symbols) {
  const group = node("div", "badges");
  for (const symbol of symbols) {
    const [style, label] = toolLabels[symbol];
    group.append(node("span", "badge " + style, label));
  }
  return group;
}

export function makeLink(value, className) {
  const [url, label] = splitParts(value);
  const parsed = new URL(url);
  if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("無法開啟此網址");
  const link = node("a", className, label || url);
  link.href = parsed.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}
