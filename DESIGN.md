# DESIGN.md — 視覺語言規範（博物速寫色盤 × 大字高焦點中文投影架構）

> **適用專案**：`AI 工具在獨立研究指導中的應用（V3.5｜150 分鐘新竹市進階實務版）`  
> **設計基準**：結合「**博物速寫風格（Naturalist & Botanical Sketch）**」的暖亞麻紙感與植栽色盤，並完全對齊講者既有實戰簡報（`ai-handout-workshop.vercel.app/slides/ai-prep-to-interactive` 實測架構）：**極大字級、高對比中文無襯線字體、一頁一個重點、零英文裝飾微字**。

---

## 1. Visual Philosophy & Anti-Clutter Rules（視覺哲學與減密鐵律）

### 核心設計鐵律
1. **中文大字優先（Chinese-First Projection Scale）**：禁止套用英文排版的 `14px–16px` 內文或小眉標。教室後排投影必須一眼看清：**內文與 Prompt 下限 `22px`、眉標下限 `22px`、主標題下限 `38px`（1440px 下約 `49px`，1920px 下達 `58px`）**。
2. **嚴格一頁一個重點（One Point Per Slide）**：
   - 每頁只承擔**單一核心觀念、單一提示詞或單一案例轉折**；「概念＋範例＋步驟」必須拆頁，不硬塞在同一頁。
   - 單頁總字數嚴格壓在 **80–150 中文字**以內；主標題（H1）壓在 **8–16 字、單行呈現**（`white-space: nowrap`）。
3. **零英文裝飾雜訊（No Decorative Micro-Copy）**：
   - **嚴禁**出現 `SPECIMEN NO.`、`HERBARIUM PROTOCOL`、`FIG. 01`、`TOKENS: ~140`、`FAILED AT SCALE`、`PRESS SPACE TO ADVANCE` 等無實質教學意義的英文裝飾小字與假標籤。
   - 版面上每個元素都必須直接服務講者的口說節奏，保留大面積呼吸留白。

---

## 2. Color Palette & CSS Design Tokens（博物速寫色盤與模組色條）

保留「暖亞麻紙底＋森林墨綠文字」的溫潤護眼基調，並以**左側模組色條**作為四大模組的視覺定錨：

```css
:root {
  /* === 1. 畫布與紙張階層 (Surfaces) === */
  --stage-bg: #DCE3DF;           /* 外層投影舞台底色（低飽和鼠尾草灰） */
  --bg-canvas: linear-gradient(135deg, #FFFFFFFA, #F8F6EEFC), #FAF8F2; /* 暖亞麻白畫布 */
  --bg-card: #FFFFFF;            /* 純白卡片 */
  --bg-parchment: #F6F1E4;       /* 暖燕麥羊皮紙：Prompt 框底色 */
  --bg-parchment-chip: #EAD9AF;  /* 變數佔位強調底色（柔和燕麥金） */

  /* === 2. 文字與線條 (High-Contrast Ink) === */
  --text-heading: #1E3231;       /* 深森林墨綠：H1 與重點粗體（高對比） */
  --text-body: #25302E;          /* 深炭灰：正文與 Prompt 主字 */
  --text-muted: #52625E;         /* 墨石灰：卡片副說明與圖說 */
  --border-subtle: rgba(30, 50, 49, 0.14);
  --shadow-card: 0 6px 20px rgba(30, 50, 49, 0.06);

  /* === 3. 四大模組左側主色條 (--accent 隨模組切換) === */
  --accent-m1: #3F7668;          /* 模組一｜地基與趨勢（鼠尾草綠） */
  --accent-m2: #2E6F8E;          /* 模組二｜選題、原型與高階提問（群青湖藍） */
  --accent-m3: #C96444;          /* 模組三｜跨領域困境：仙人掌（復古赤陶紅） */
  --accent-m4: #B88428;          /* 模組四｜邊界、評量與落地（秋日暖赭金） */
  --accent: var(--accent-m1);    /* 預設當前模組強調色 */

  /* === 4. 工具層級徽章三色（簡潔純中文標記） === */
  --badge-fast-bg: #E4F0EC;      /* 💬 一般／快速模型 */
  --badge-fast-fg: #1F4D42;
  --badge-reason-bg: #233B39;    /* 🧠 高階推理模型 */
  --badge-reason-fg: #F8F7F2;
  --badge-agent-bg: #2D5275;     /* 🤖 需 Agent 協助 */
  --badge-agent-fg: #FFFFFF;

  /* === 5. 警示語意色 === */
  --color-danger: #C85A48;       /* 紅線／反例警示 */
  --color-danger-soft: #FDF0ED;
  --color-ok: #3F7668;           /* 正確做法／檢核 */
  --color-ok-soft: #EEF6F3;

  /* === 6. 字體堆疊（對齊講者慣用之系統無襯線中文字體，零載入延遲） === */
  --font-sans: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif;
  --font-mono: ui-monospace, "Cascadia Mono", "Consolas", monospace;
}
```

---

## 3. Typography Scale & Slide Geometry（大字級與畫布幾何規格）

完全對齊 `ai-handout-workshop.vercel.app` 在 `1440×900` 與 `1920×1080` 投影環境下的實測比例：

### 畫布與區段比例
- **投影片畫布（`.slide`）**：
  - `aspect-ratio: 16 / 9`；`width: min(100vw, 177.778vh)`；`overflow: hidden`
  - **左側模組色條**：`width: clamp(8px, 0.65vw, 12px)`（`background: var(--accent)`）
  - **安全內距**：`padding-block: clamp(38px, 4.2vh, 70px)`、`padding-inline: 6%`
- **頁首區（`.header`）**：固定佔畫布高度 **`20%`**，底部 `1px solid var(--border-subtle)`，右側配置大字頁號（或精簡工具徽章）。
- **內容區（`.body`）**：佔畫布高度 **`80%`**，`padding-top: clamp(22px, 2.2vw, 38px)`。

### 中文字級階層對照表

| 元素 | CSS 字級規則 | 1440px 實測 | 1920px 實測 | 字重 / 行高 | 密度上限 |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **封面主標題** | `clamp(56px, 4.4vw, 80px)` | `63px` | `80px` | `900` / `1.14` | 12–16 字 |
| **單頁主標題 (H1)** | `clamp(38px, 3.4vw, 58px)` | `49px` | `58px` | `900` / `1.14` | **單行 ≤ 16 字** |
| **眉標 (Kicker)** | `clamp(22px, 1.5vw, 28px)` | `22px` | `28px` | `800` / `1.25` | 10–14 字 |
| **右上頁號 (`.number`)** | `clamp(34px, 3vw, 52px)` | `43px` | `52px` | `900` / `1.0` | 2 位數（如 `14`） |
| **卡片小標 (`h2` / `strong`)** | `clamp(24px, 1.65vw, 32px)` | `24px` | `32px` | `850` / `1.25` | 4–10 字 |
| **正文 / 條列 / Prompt 框** | `clamp(22px, 1.58vw, 29px)` | `23px` | `29px` | `500` / `1.55` | 每點 ≤ 24 字；Prompt ≤ 140 字 |
| **放大焦點金句 (`.lead-lg`)** | `clamp(28px, 2vw, 36px)` | `29px` | `36px` | `800` / `1.48` | 1–2 句話 |
| **表格內文** | `clamp(18px, 1.15vw, 22px)` | `18px` | `22px` | `500` / `1.42` | 每格 ≤ 14 字 |
| **左下頁碼 / 右下控制列** | `14px`（固定） | `14px` | `14px` | `800` / `1.2` | 右下控制列平時 `opacity: 0.22`，滑入顯現 |

---

## 4. Core UI Components（極簡高焦點元件規格）

1. **工具層級徽章（右上角，置於大頁號左側）**：
   - `font-size: clamp(16px, 1.15vw, 20px)`、`font-weight: 700`、`padding: 6px 16px`、`border-radius: 9999px`。
   - 僅顯示純中文標記（`💬 一般／快速模型`、`🧠 高階推理模型`、`🤖 需 Agent 協助`），不附加多餘英文副標。
2. **Prompt 羊皮紙框（對齊 `ai-handout-workshop` Slide 30 `blockquote` 焦點風格）**：
   - 背景 `--bg-parchment`（`#F6F1E4`），左側粗色條 `6px solid var(--accent)`，內距 `clamp(24px, 2.2vw, 36px)`，圓角 `10px`。
   - 字級與正文同級（**`clamp(22px, 1.58vw, 29px)`**，行高 `1.58`），讓全教室直接讀得清楚！
   - 右上角僅放一枚乾淨的 `📋 複製提示詞` 按鈕（點擊回饋 `已複製 ✓`）。
3. **極簡卡片（3 欄 / 2×2 / 3×2 格）**：
   - 純白底 `#FFFFFF`、頂邊 `4px solid var(--accent)`、內距 `1.05em 1.15em`、圓角 `8px`。
   - **每張卡片最多 2 行文字**（1 行粗體標題 ＋ 1 行精簡說明），絕不在卡片內塞入次級標籤或微字註腳。
4. **現場倒數計時器（僅用於 P36 8 分鐘討論、P42 5 分鐘演練）**：
   - 置於右側獨立區塊，等寬大字 `clamp(44px, 3.6vw, 64px)` 搭配「開始／重設」兩顆清楚按鈕。
5. **極簡底部導覽列**：
   - 左下角：`01 / 48`（`14px` 粗體，不搶戲）。
   - 右下角：精簡下拉跳頁選單 ＋ 上頁／下頁／備忘／全螢幕圓形按鈕，**預設 `opacity: 0.22`，滑鼠移近時轉為 `1`**。
   - 最底邊：`5px` 進度條（`background: var(--accent)`）。

---

## 5. Standard Slide Archetypes（6 種高焦點標準版型）

| 代號 | 版型名稱 | 畫面結構（嚴格最多 2 個主視覺區） | 適用頁型 |
| :--- | :--- | :--- | :--- |
| **T1** | `Cover / Statement` | 全幅封面（左大標題＋講者資訊，右大張博物速寫圖）或全頁大字金句頁（`.lead-lg`）。 | 封面、破題定錨、核心心法、結尾 |
| **T2** | `Cards Grid (3 or 4 or 6)` | 單排 3 欄或 2×2／3×2 極簡白卡（每卡僅 1 標題＋1 短句）＋ 底部最多 1 句總結。 | 路線圖、三層架構、科展趨勢、三大防線 |
| **T3** | `Two Columns Split` | 左右雙欄（`gap: clamp(32px, 4vw, 68px)`）＋ 中央 `1px` 細線，每欄最多 3–4 短條列。 | 正反對比（VS）、觀點切換、ISEF 許可對照 |
| **T4** | `Prompt + Visual` | 左側 52% 大字 Prompt 羊皮紙框（含複製鈕），右側 48% 單張截圖或極簡視覺圖說。 | 所有提示詞示範頁（Notion、發想、系統限制、反彩虹屁） |
| **T5** | `Visual Spotlight` | 左文右大圖（或大圖＋1 句圖說），聚焦單一真實案例截圖或互動主站入口。 | 講者戰績、NotebookLM、黑白禁手棋主站、仙人掌實測 |
| **T6** | `Exercise + Timer` | 左側 1 個清楚的討論題或紀錄範例，右側大字現場倒數計時器。 | 模組三 8 分鐘討論、模組四 5 分鐘紀錄演練 |

---

## 6. Motion, Click-Reveal & Print Guardrails（動態、逐步揭示與輸出防護）

1. **點擊逐塊浮現（`click-sections`）**：使用 `opacity: 0 -> 1` 與微幅位移 `translateY(8px -> 0)`（保留原位不跳版），一次只讓聽眾看當前要講的那一塊。
2. **安全視窗與不裁切**：16:9 畫布內含字級最小 `22px`，確保在 `1280×720`、`1440×900`、`1920×1080` 全尺寸下皆零垂直溢出。
3. **PDF 列印模式（`@media print`）**：`@page { size: 16in 9in; margin: 0; }`，自動展開所有點擊揭示區塊，隱藏右下角導覽控制列與計時操作鈕。
