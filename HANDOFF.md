# AI 工具在獨立研究指導中的應用｜工作交接

本專案為交付新竹市資優教師的 **150 分鐘互動簡報（V3.6 定案版｜48 頁）**。架構嚴格採用「**文字與版面分離**」設計：所有內容皆寫在純文字 `slides.md`，排版引擎與樣式固定在 `index.html`、`css/` 與 `js/`，講者開講前只需修改 `slides.md` 即可即時生效，不必碰觸程式。

## 從哪裡接手（文字與版面分離架構）

| 路徑 | 角色 | 修改頻率 |
| :--- | :--- | :--- |
| [slides.md](slides.md) | **純文字內容庫**（標題、投影重點、Prompt、講者備註、配時、圖片路徑） | **臨時改字只改這支** |
| [index.html](index.html) | 簡報播放入口（外框與對話框結構） | 不需修改 |
| [js/deck.js](js/deck.js) | 投影片渲染、逐步揭示、頁碼連結、目錄、備註與全螢幕 | 不需修改 |
| [js/parser.js](js/parser.js) | 解析 `slides.md`、工具徽章與累計配時 | 不需修改 |
| [js/widgets.js](js/widgets.js) | 提示詞一鍵複製、倒數計時與圖片放大 | 不需修改 |
| [css/theme.css](css/theme.css) | 16:9 版型（`T1`–`T6`）、小視窗版型與列印（含 `tokens.css`、`components.css`） | 僅調視覺樣式時才改 |
| [scripts/extract_assets.py](scripts/extract_assets.py) | 從舊 PPTX 的 `ppt/media/` 抽取指定原圖 | 已執行完成 |
| [DESIGN.md](DESIGN.md) | 博物速寫、色盤、中文投影字級與六種版型規格 | 設計參考 |

## 講者臨時改字速查（只改 `slides.md`）

1. 每張投影片以獨立一行 `---` 分隔，第一行 `# 標題` 即為該頁主標（建議 ≤ 16 字）。
2. 修改條列重點：直接改 `- 小標 | 說明文字`（或單句 `- 說明文字`）。
3. 修改提示詞：改 `prompt: ...` 該行文字（`【...】` 會自動套用醒目標記色塊）。
4. 修改講者備註：改 `notes: ...`（按 `N` 鍵查看，不會出現在投影主畫面上）。
5. 換版型不需改 HTML：直接改 `layout: T1`–`T6`（`T1` 金句/`cover`、`T2` 卡片網格、`T3` 左右雙欄、`T4` Prompt 框、`T5` 案例焦點、`T6` 演練計時）。
6. 臨時想跳過某頁：加上一行 `skip: true` 即可隱藏該頁並自動重算頁碼與總時間。

## 啟動預覽

在專案根目錄執行以下命令，再用瀏覽器開啟 [本機預覽](http://127.0.0.1:8765/)：

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

以 `#P20` 等網址片段可直達指定頁。改完 `slides.md` 後重新整理瀏覽器即可查看變更。

## V3.6 內容定稿摘要（對齊 Notion 最新藍圖）

- **唯一基準**：已完全同步 [Notion 150min_slide_blueprint](https://app.notion.com/p/a7a18ecbcf8d82c8999601aa0a75c9c6)（48 頁、150 分鐘：模組一 27 分、模組二 48 分、75–85 分休息、模組三 32 分、模組四 33 分）。
- **P04–P05 認知外包風險**：移除原問卷統計頁，改由 P04「思考增幅 VS 大腦外包」（配圖 `AI一念間.png`）接續 P05「認知外包的四個隱形代價」（MIT 研究與四大風險），並於 P37（訓練輪原則）及 P47（不可外包評量）首尾呼應。
- **P15 研究問題演化案例**：改採已公開發表的「感染方塊的問題演化」（不公開進行中的方版切割研究）。
- **P17–P18 文獻查找與教師逼問**：P17 以講者「黑白禁手棋」於 Gemini／ChatGPT 的真實查找經驗說明兩大時機與三大風險；P18 以**老師三連逼問**（「你怎麼知道這是對的？」「來源如何確定？」「文獻和你的實驗條件相同嗎？」）為核心防線，搭配 Gemini Notebook 與 Agent 整理入 Notion 文獻庫。

## 素材狀態

- **已抽取並掛載舊 PPTX 原圖（`assets/legacy/`）**：
  - `logo/image2.png`、`logo/image3.png` → P01、P48 單位標誌
  - `awards/image14.png`、`image15.jpeg` → P03 指導戰績
  - `notion/image37.jpeg`、`image38.jpeg`、`image39.jpg` → P09–P10 Notion 研究基地
  - `notebooklm/image55.jpeg`、`image60.jpeg` → P18 Gemini Notebook 查證圖
  - `prototypes/image63.png`、`image64.png` → P20 黑白禁手棋、P21 感染方塊
  - `standalone/AI一念間.png` → P04；`standalone/AI研究陷阱與安全指南.png` → P44
- **植物速寫底圖與生成圖**：`assets/botanical/` 四張模組底圖、封面 `stitch-prototype/cover_botanical_illustration.jpg`、P28 `assets/generated/cactus_alginate_specimen.png`。

## 驗證結果與剩餘工作

| 項目 | 狀態 |
| :--- | :--- |
| 文稿解析與資產檢查 | Node `parseSlides` 已通過驗證：**48 張可播放頁、合計 150 分鐘**（M1 27m / M2 48m / 休息 10m / M3 32m / M4 33m），所有引用圖片皆存在 |
| 控場程式 | 支援方向鍵、空白鍵、Page Up／Down、`G` 目錄、`N` 備註、`F` 全螢幕、逐步揭示、Prompt 複製與 P36/P42 倒數計時 |
| 瀏覽器實機驗收 | 建議於 Chrome / Edge 開啟 `http://127.0.0.1:8765/` 逐頁確認 16:9 投影版面（特別是新加圖片的 P03、P04、P09、P10、P18、P20、P21、P44）與列印預覽 |

## 目前進程與下一步（2026-12-02）

### 已完成
- **Notion 單一事實來源定稿（V3.6）**：[Notion 150min_slide_blueprint](https://app.notion.com/p/a7a18ecbcf8d82c8999601aa0a75c9c6) 已更新定稿（P04–P05 認知外包風險、P15 感染方塊演化、P17 黑白禁手棋文獻查找、P18 教師三連逼問＋Gemini Notebook／Agent 收納、P37 訓練輪原則、P47 不可外包評量；已移除未公開之方版切割案例）。
- **素材抽取與掛載**：已執行 `scripts/extract_assets.py` 抽出舊 PPTX 原圖至 `assets/legacy/`，並複製雲端硬碟獨立圖檔至 `assets/legacy/standalone/`。
- **`slides.md` 同步與程式檢查**：已完全對齊 V3.6 寫入 `slides.md`（保持「純文字與版面分離」），並透過 Node `parseSlides` 通過 48 頁、150 分鐘配時與全圖檔路徑驗證。

### 切換回本專案後接續步驟
1. **啟動本地預覽並實機驗收畫面**：於 `D:\WebDesign\AI-Research-Guidence` 執行 `python -m http.server 8765 --bind 127.0.0.1`，開啟 `http://127.0.0.1:8765/`，在 16:9 視窗逐頁檢查版面與圖片裁切（重點頁：`P01`、`P03`、`P04`、`P09`、`P10`、`P15`、`P17`、`P18`、`P20`、`P21`、`P44`、`P48`）。
2. **互動與列印測試**：實測 Prompt 一鍵複製鈕、`P36`（8 分鐘）與 `P42`（5 分鐘）倒數計時器、`G` 目錄、`N` 講者備註與瀏覽器列印預覽（確認 48 頁皆自動展開且各佔一頁 16:9 橫式）。
3. **選用同步與發布**：本機 `docs/150min_slide_blueprint.md` 若仍為舊版 V3.5，可視需要對齊 Notion V3.6（目前以 Notion 該頁為唯一基準）；驗收完成後再進行 Git commit 與靜態部署（Netlify Drop / Vercel）。
