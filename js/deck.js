import { badges, makeLink, modules, node, parseSlides } from "./parser.js";
import { picture, promptCard, timerCard } from "./widgets.js";

const deck = document.querySelector("#deck");
const controls = document.querySelector("#controls");
const status = document.querySelector("#status");
const panel = document.querySelector("#panel");
const panelTitle = document.querySelector("#panel-title");
const panelBody = document.querySelector("#panel-body");
const nextButton = controls.querySelector('[data-action="next"]');
const prevButton = controls.querySelector('[data-action="prev"]');
const plates = [1, 4, 5, 7];
let slides = [];
let pages = [];
let current = 0;
let step = 1;

function openPanel(title, content, type) {
  panelTitle.textContent = title;
  panelBody.replaceChildren(...content);
  panel.dataset.type = type;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

function isBlendable(src, slide) {
  return slide.blend
    || src.includes("assets/generated/")
    || src.includes("roadmap_4stages")
    || src.includes("cover_botanical");
}

function renderMedia(slide) {
  const figure = node("figure", "visual");
  if (isBlendable(slide.images[0][0], slide)) figure.classList.add("blend-art");
  const open = node("button", "image-open");
  const image = picture(...slide.images[0]);
  const caption = node("figcaption", "", slide.images[0][1]);
  open.append(image);
  open.setAttribute("aria-label", "放大圖像");
  open.addEventListener("click", event => {
    event.stopPropagation();
    openPanel(image.alt || slide.title, [picture(image.src, image.alt, "enlarged")], "image");
  });
  figure.append(open);
  if (slide.images[0][1] && !figure.classList.contains("blend-art")) figure.append(caption);

  let setMediaIndex = null;
  if (slide.images.length > 1) {
    const choices = node("div", "image-choices");
    const buttons = slide.images.map(([src, alt], index) => {
      const button = node("button", "", String(index + 1));
      button.title = alt;
      button.setAttribute("aria-label", alt);
      button.setAttribute("aria-pressed", String(index === 0));
      button.addEventListener("click", event => {
        event.stopPropagation();
        setMediaIndex(index);
      });
      choices.append(button);
      return button;
    });
    setMediaIndex = index => {
      const safe = Math.max(0, Math.min(slide.images.length - 1, index));
      const [src, alt] = slide.images[safe];
      image.src = src;
      image.alt = alt;
      caption.textContent = alt;
      buttons.forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === safe)));
    };
    figure.append(choices);
  }
  return { figure, setMediaIndex };
}

function renderEmbed(slide) {
  const [url, label = "開啟互動頁面 ↗"] = slide.embed.split(" | ").map(s => s.trim());
  const box = node("div", "embed-panel");
  const bar = node("div", "embed-bar");
  bar.append(node("span", "embed-title", "互動實驗室"), makeLink(url + " | " + label, "embed-ext"));
  const iframe = document.createElement("iframe");
  iframe.src = url;
  iframe.title = label;
  iframe.loading = "lazy";
  iframe.allow = "fullscreen";
  box.append(bar, iframe);
  return box;
}

function renderNotionHub() {
  const hub = node("div", "notion-hub-wrap");

  const contrast = node("div", "notion-contrast");
  contrast.innerHTML = `
    <span class="contrast-tag">告別零碎對話</span>
    <span class="contrast-text">只留在 AI 聊天室裡，三週後還找得到當時為何否決那個假設嗎？</span>
  `;

  const windowEl = node("div", "notion-window");
  windowEl.innerHTML = `
    <div class="notion-topbar">
      <span class="dot"></span><span class="dot"></span><span class="dot"></span>
      <span class="notion-win-title">N　專題研究指揮中心｜單一事實來源</span>
    </div>
    <div class="notion-columns">
      <section class="notion-col">
        <div class="notion-col-head"><span class="notion-icon">🗂️</span><h3>集中管理</h3></div>
        <p class="notion-col-sub">把所有散落素材收進同一個研究主頁</p>
        <ul class="notion-list">
          <li><strong>研究問題</strong>：核心假設與界定範圍</li>
          <li><strong>文獻證據</strong>：原文頁碼與適用條件</li>
          <li><strong>原始資料</strong>：實驗數據、手稿與程式</li>
        </ul>
      </section>
      <section class="notion-col">
        <div class="notion-col-head"><span class="notion-icon">🌿</span><h3>版本控制</h3></div>
        <p class="notion-col-sub">保留每一次失敗與轉向的決策脈絡</p>
        <div class="version-tree">
          <div class="v-node"><span>v1</span> 初版猜想與手推紀錄</div>
          <div class="v-arrow">↓ 遇反例修正</div>
          <div class="v-node"><span>v2</span> 縮限條件＋對照組重測</div>
          <div class="v-arrow">↓ 查核定案</div>
          <div class="v-node final"><span>Final</span> 口試可追溯的完整證據鏈</div>
        </div>
      </section>
      <section class="notion-col">
        <div class="notion-col-head"><span class="notion-icon">🧭</span><h3>進度可視化</h3></div>
        <p class="notion-col-sub">師生共看同一張儀表板，對齊下一步</p>
        <div class="status-rows">
          <div class="status-pill done">● 已驗證｜文獻原文核對</div>
          <div class="status-pill doing">◐ 進行中｜原型邊界測試</div>
          <div class="status-pill todo">○ 待確認｜AI 質疑預試</div>
        </div>
      </section>
    </div>
  `;

  hub.append(contrast, windowEl);
  return hub;
}

function renderItems(slide) {
  const group = node("div", "group");

  if (slide.variant === "data-table") {
    const table = node("table", "record");
    const labels = table.createTHead().insertRow();
    const values = table.createTBody().insertRow();
    for (const { label, detail } of slide.items) {
      const heading = node("th", "", label);
      heading.scope = "col";
      labels.append(heading);
      values.insertCell().textContent = detail;
    }
    group.append(table);
    return group;
  }

  if (slide.variant === "rules-table") {
    const table = node("table", "rules-table");
    const head = table.createTHead().insertRow();
    ["AI 使用情境", "允許", "ISEF 指引條件"].forEach(text => {
      const th = node("th", "", text);
      th.scope = "col";
      head.append(th);
    });
    const tbody = table.createTBody();
    for (const { label, detail, extra } of slide.items) {
      const row = tbody.insertRow();
      const allowed = detail === "可";
      row.className = allowed ? "row-allow" : "row-deny";
      row.insertCell().textContent = label;
      const badgeCell = row.insertCell();
      badgeCell.append(node("span", "rule-pill " + (allowed ? "allow" : "deny"), detail));
      row.insertCell().textContent = extra;
    }
    group.append(table);
    return group;
  }

  if (slide.variant === "achievements") {
    const kpis = node("div", "kpi-strip");
    [
      ["10 件", "第 52–66 屆科展獲獎"],
      ["4 屆", "IEYI 發明展全國／市賽"],
      ["3 項", "Start! AI 智慧小車"]
    ].forEach(([num, text]) => {
      const kpi = node("div", "kpi-card");
      kpi.append(node("strong", "kpi-num", num), node("span", "kpi-label", text));
      kpis.append(kpi);
    });
    group.append(kpis);
  }

  const columnCount = slide.variant === "sequence" || slide.variant === "roadmap" || slide.variant === "card-art"
    ? slide.items.length
    : (slide.items.length === 4 ? 2 : Math.min(slide.items.length, 3));
  group.style.setProperty("--cols", columnCount);

  slide.items.forEach(({ label, detail, extra, bullets }, idx) => {
    const item = node("div", "item");
    if (slide.variant === "reviewer-qa") {
      item.append(node("span", "qa-num", String(idx + 1).padStart(2, "0")));
    } else if (slide.variant === "card-art") {
      item.append(node("span", "stage-badge", String(idx + 1).padStart(2, "0")));
      if (extra) {
        const artWrap = node("div", "item-art");
        artWrap.append(picture(extra, label, "card-art-img"));
        item.append(artWrap);
      }
    } else if (slide.variant === "interrogation" && idx < 3) {
      item.classList.add("quote-card");
    } else if (slide.variant === "interrogation" && idx === 3) {
      item.classList.add("dual-track-bar");
    }

    const content = node("div", "item-content");
    if (detail || bullets.length) content.append(node("strong", "item-title", label));
    if (detail) content.append(node("p", "", detail));
    if (!detail && !bullets.length) content.append(node("p", "", label));
    if (extra && slide.variant !== "rules-table" && slide.variant !== "card-art") {
      content.append(node("p", "item-sub", extra));
    }
    if (bullets.length) {
      const ul = node("ul", "item-bullets");
      for (const b of bullets) ul.append(node("li", "", b));
      content.append(ul);
    }
    item.append(content);
    group.append(item);
  });

  return group;
}

function renderQr(slide) {
  const [url, src] = slide.qr.split(" | ").map(s => s.trim());
  const box = node("div", "cover-qr");
  const openBtn = node("button", "qr-open");
  openBtn.type = "button";
  openBtn.title = "點擊放大 QR Code";
  openBtn.setAttribute("aria-label", "放大線上簡報 QR Code");
  openBtn.append(picture(src, "線上簡報 QR Code：" + url));
  openBtn.addEventListener("click", event => {
    event.stopPropagation();
    const enlargedImg = picture(src, "線上簡報 QR Code", "enlarged qr-enlarged");
    const modalUrl = makeLink(url + " | " + url, "qr-modal-url");
    openPanel("線上簡報 QR Code", [enlargedImg, modalUrl], "image");
  });

  const info = node("div", "qr-info");
  info.append(node("span", "qr-label", "線上簡報（點擊 QR Code 可放大）"), makeLink(url + " | " + url, "qr-url"));
  box.append(openBtn, info);
  return box;
}

function renderSlide(slide, index) {
  const article = node("article", "slide " + slide.layout + " m" + slide.module);
  article.dataset.page = slide.id;
  article.id = slide.id;
  article.setAttribute("aria-labelledby", slide.id + "-title");
  const backdrop = new URL("assets/botanical/image" + plates[slide.module - 1] + ".jpg", document.baseURI);
  article.style.setProperty("--plate", 'url("' + backdrop.href + '")');
  if (slide.variant) article.classList.add(slide.variant);
  if (slide.images.length) article.classList.add("with-media");
  if (slide.embed) article.classList.add("with-embed");

  if (slide.variant === "full-bleed") {
    const img = picture(...slide.images[0], "full-bleed-img");
    article.append(img);
    const footer = node("footer", "subtle-footer", slide.id + "  ·  " + (index + 1) + " / " + slides.length);
    const progress = node("div", "progress");
    progress.style.width = ((index + 1) / slides.length * 100) + "%";
    progress.setAttribute("aria-hidden", "true");
    article.append(footer, progress);
    return { article, items: [], setMediaIndex: null, imageCount: 1 };
  }

  const header = node("header", "slide-header");
  const top = node("div", "top");
  const kicker = slide.variant === "cover" ? "150 分鐘・新竹市進階實務" : modules[slide.module - 1];
  top.append(node("p", "kicker", kicker), badges(slide.badges));
  const heading = node("h1", "", slide.title);
  heading.id = slide.id + "-title";
  header.append(top, heading);

  const body = node("div", "body");
  let group = null;
  let media = null;

  if (slide.variant === "notion-hub") {
    article.append(header);
    body.append(renderNotionHub());
  } else {
    group = renderItems(slide);
    if (slide.link) group.append(makeLink(slide.link, "launch"));
    if (slide.logos.length) {
      const logos = node("div", "logos");
      logos.append(...slide.logos.map(([src, alt]) => picture(src, alt)));
      group.append(logos);
    }
    if (slide.qr) group.append(renderQr(slide));

    if (slide.variant === "cover") {
      const coverText = node("div", "cover-text");
      coverText.append(header, group);
      media = renderMedia(slide);
      body.append(coverText, media.figure);
    } else if (slide.variant === "roadmap") {
      article.append(header);
      if (slide.images.length) {
        media = renderMedia(slide);
        body.append(media.figure);
      }
      body.append(group);
    } else if (slide.embed) {
      article.append(header);
      body.append(group, renderEmbed(slide));
    } else {
      article.append(header);
      if (slide.prompt) body.append(promptCard(slide));
      if (slide.prompt && slide.images.length) {
        const side = node("div", "prompt-side");
        media = renderMedia(slide);
        side.append(media.figure, group);
        body.append(side);
      } else {
        body.append(group);
        if (slide.images.length) {
          media = renderMedia(slide);
          body.append(media.figure);
        }
      }
      if (slide.layout === "T6") body.append(timerCard(slide.duration));
    }
  }
  article.append(body);

  if (slide.caption) article.append(node("p", "caption", slide.caption));
  const footer = node("footer", "", slide.id + "  ·  " + (index + 1) + " / " + slides.length);
  const progress = node("div", "progress");
  progress.style.width = ((index + 1) / slides.length * 100) + "%";
  progress.setAttribute("aria-hidden", "true");
  article.append(footer, progress);

  return {
    article,
    items: group ? Array.from(group.querySelectorAll(".item")) : [],
    setMediaIndex: media?.setMediaIndex || null,
    imageCount: slide.images.length
  };
}

function lastStep(index) {
  const slide = slides[index];
  const page = pages[index];
  if (slide.reveal && page.items.length) return page.items.length;
  if (page.imageCount > 1) return page.imageCount;
  return 1;
}

function draw() {
  const { article, items, setMediaIndex, imageCount } = pages[current];
  const slide = slides[current];
  article.classList.add("active");
  article.removeAttribute("aria-hidden");
  for (const [index, item] of items.entries()) {
    const hidden = slide.reveal && index >= step;
    item.classList.toggle("future", hidden);
    item.classList.toggle("current-step", slide.reveal && index === step - 1);
    item.setAttribute("aria-hidden", String(hidden));
  }
  if (setMediaIndex && imageCount > 1) {
    const imgIdx = slide.reveal ? Math.min(imageCount - 1, Math.floor((step - 1) * imageCount / Math.max(1, items.length))) : step - 1;
    setMediaIndex(imgIdx);
  }
  prevButton.disabled = current === 0 && step === 1;
  nextButton.disabled = current === slides.length - 1 && step === lastStep(current);
}

function go(index, revealed = 1, updateHash = true) {
  if (index < 0 || index >= slides.length) return;
  const previous = pages[current].article;
  previous.classList.remove("active");
  previous.setAttribute("aria-hidden", "true");
  current = index;
  step = revealed;
  draw();
  if (updateHash && location.hash !== "#" + slides[current].id) {
    history.replaceState(null, "", "#" + slides[current].id);
  }
  window.scrollTo(0, 0);
}

function stepDeck(direction) {
  const next = step + direction;
  if (next >= 1 && next <= lastStep(current)) {
    step = next;
    draw();
  } else {
    const index = current + direction;
    if (pages[index]) go(index, direction < 0 ? lastStep(index) : 1);
  }
}

function showMenu() {
  const sections = modules.map((label, module) => {
    const section = node("section", "toc-module");
    const entries = node("div", "entries");
    slides.forEach((slide, index) => {
      if (slide.module !== module + 1) return;
      const button = node("button", "entry", slide.id + "　" + slide.title);
      if (index === current) button.setAttribute("aria-current", "page");
      button.addEventListener("click", () => {
        panel.close();
        go(index);
        deck.focus({ preventScroll: true });
      });
      entries.append(button);
    });
    section.append(node("h3", "", label), entries);
    return section;
  });
  const print = node("button", "", "列印／另存 PDF");
  print.addEventListener("click", () => {
    panel.close();
    window.print();
  });
  openPanel("投影片目錄", [print, ...sections], "menu");
}

function showNotes() {
  const slide = slides[current];
  const time = node("p", "note-time", "第 " + slide.start + "–" + slide.end + " 分鐘 · 本頁 " + slide.duration + " 分鐘");
  const notes = node("p", "note-text", slide.notes);
  const children = [time, notes];
  if (slide.source) children.push(makeLink(slide.source, "note-source"));
  openPanel(slide.id + "　" + slide.title, children, "notes");
}

function togglePanel(type, show) {
  if (panel.open && panel.dataset.type === type) panel.close();
  else show();
}

const actions = {
  prev: () => stepDeck(-1),
  next: () => stepDeck(1),
  menu: () => togglePanel("menu", showMenu),
  notes: () => togglePanel("notes", showNotes),
  full: async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      openPanel("全螢幕投影", [node("p", "", "這個瀏覽器未能進入全螢幕。可用瀏覽器的全螢幕功能投影。")], "fullscreen");
    }
  }
};

function wireControls() {
  const keys = new Map([
    ["ArrowRight", "next"], ["PageDown", "next"], [" ", "next"],
    ["ArrowLeft", "prev"], ["PageUp", "prev"], ["g", "menu"], ["n", "notes"], ["f", "full"]
  ]);
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
    const action = keys.get(event.key.toLowerCase()) || keys.get(event.key);
    if (!action || (panel.open && !["menu", "notes"].includes(action))) return;
    if (event.key === " " && event.target.closest?.("button, a, input, textarea")) return;
    event.preventDefault();
    actions[action]();
  });
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (button) {
      if (event.detail && ["prev", "next"].includes(button.dataset.action)) deck.focus({ preventScroll: true });
      actions[button.dataset.action]();
    }
  });
  deck.addEventListener("click", event => {
    const slide = event.target.closest(".slide");
    if (!slide || event.target.closest("button, a, iframe, .embed-panel") || window.getSelection().toString()) return;
    stepDeck(1);
  });
  window.addEventListener("hashchange", openHash);
}

function openHash() {
  const index = slides.findIndex(slide => "#" + slide.id === location.hash.toUpperCase());
  go(Math.max(0, index), 1, index < 0);
}

async function init() {
  const response = await fetch("./slides.md", { cache: "no-cache" });
  if (!response.ok) throw new Error("無法讀取 slides.md");
  slides = parseSlides(await response.text());
  if (!slides.length) throw new Error("沒有可播放的投影片");
  pages = slides.map(renderSlide);
  deck.append(...pages.map(page => page.article));
  wireControls();
  controls.hidden = false;
  status.hidden = true;
  openHash();
}

init().catch(error => {
  status.textContent = location.protocol === "file:"
    ? "請用本機靜態伺服器開啟簡報，以讀取 slides.md。"
    : "無法載入簡報。" + error.message;
});
