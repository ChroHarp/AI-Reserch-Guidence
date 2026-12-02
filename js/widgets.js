import { badges, node } from "./parser.js";

const formatTime = seconds =>
  [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, "0")).join(":");

function control(label, handler) {
  const button = node("button", "", label);
  button.type = "button";
  button.addEventListener("click", handler);
  return button;
}

export function timerCard(minutes) {
  const total = minutes * 60_000;
  const timer = node("div", "timer");
  const clock = node("output", "", formatTime(minutes * 60));
  clock.setAttribute("aria-label", "剩餘時間");
  clock.setAttribute("aria-live", "off");
  const message = node("p", "timer-message");
  message.setAttribute("role", "status");
  let remaining = total;
  let deadline = 0;
  let interval;

  function stop() {
    clearInterval(interval);
    deadline = 0;
    toggle.textContent = remaining === total || remaining === 0 ? "開始" : "繼續";
  }

  function tick() {
    remaining = Math.max(0, deadline - Date.now());
    clock.textContent = formatTime(Math.ceil(remaining / 1000));
    if (remaining === 0) {
      stop();
      message.textContent = "時間到";
    }
  }

  const toggle = control("開始", () => {
    if (deadline) {
      tick();
      stop();
      return;
    }
    if (!remaining) remaining = total;
    message.textContent = "";
    deadline = Date.now() + remaining;
    toggle.textContent = "暫停";
    interval = setInterval(tick, 100);
    tick();
  });
  const reset = control("重設", () => {
    remaining = total;
    stop();
    clock.textContent = formatTime(minutes * 60);
    message.textContent = "";
  });
  const actions = node("div", "timer-actions");
  actions.append(toggle, reset);
  timer.append(clock, actions, message);
  return timer;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = node("textarea", "clipboard-fallback");
    const focus = document.activeElement;
    field.value = text;
    document.body.append(field);
    field.select();
    try {
      if (!document.execCommand("copy")) throw new Error("無法複製");
    } finally {
      field.remove();
      focus?.focus({ preventScroll: true });
    }
  }
}

export function promptCard(slide) {
  const card = node("div", "prompt");
  const header = node("header", "prompt-header");
  const paragraph = node("p", "prompt-text");
  let feedback;
  for (const part of slide.prompt.split(/(【[^】]+】)/u)) {
    paragraph.append(part.startsWith("【") ? node("mark", "", part) : document.createTextNode(part));
  }

  const copy = control(slide.id === "P48" ? "複製作業模板" : "📋 複製提示詞", async () => {
    clearTimeout(feedback);
    try {
      await copyText(slide.prompt);
      copy.textContent = "已複製 ✓";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = "已選取文字";
    }
    feedback = setTimeout(() => { copy.textContent = copy.dataset.label; }, 1800);
  });
  copy.dataset.label = copy.textContent;
  copy.setAttribute("aria-live", "polite");
  header.append(badges(slide.badges), copy);
  card.append(header, paragraph);
  return card;
}

export function picture(src, alt, style = "") {
  const img = node("img", style);
  img.src = src;
  img.alt = alt;
  img.decoding = "async";
  return img;
}
