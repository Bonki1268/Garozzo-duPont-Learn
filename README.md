# Garozzo-duPont 制度講義

Garozzo-duPont（Papi SNABU 2K）橋牌叫牌制度的中文講義，附一個可搜尋、可逐層點選的叫序瀏覽器。制度以自然 2/1 GF 為底，無競叫時大量使用人工接力描述牌型。

**線上閱讀：** https://bonki1268.github.io/Garozzo-duPont-Learn/

| 頁面 | 內容 |
|---|---|
| [講義](https://bonki1268.github.io/Garozzo-duPont-Learn/) | 九章講義：開叫範圍、應叫、接力、競叫、待確認清單與練習題 |
| [叫序瀏覽器](https://bonki1268.github.io/Garozzo-duPont-Learn/tool.html) | 29 棵叫序樹，可搜尋叫序或意義，逐層查看後續叫品 |
| [快速學會 G-dP](https://bonki1268.github.io/Garozzo-duPont-Learn/learn.html) | 五步學習法：骨架、三個模板、差異卡、主動回想測驗、發牌對叫 |

## 講義章節

1. 文獻說明（含記號約定）
2. 開叫總覽與整體風格
3. 通用工具：GAR 接力、XYZ、加叫後的問叫、扣叫原則
4. 1♣ 開叫
5. 1♦ 開叫（含本隊補充：1♦–1M–2♦–2oM）
6. 高花開叫：Gazilli、1M–2♣ GAR、集中單套跳應叫
7. 1NT、2♣、2♦ 與其他開叫
8. 競叫
9. 待確認清單與練習題

通用工具放在各開叫之前，先學模板，再看各開叫怎麼套用。

## 叫序瀏覽器用法

- **搜尋叫序：** 用英文字母直接打，例如 `1d1s2c` 代表 1♦–1♠–2♣（c/d/h/s = ♣/♦/♥/♠，`n` 或 `nt` = NT）。
- **搜尋意義：** 打關鍵字，例如 `GAR`、`Stayman`、`splinter`。
- **逐層查看：** 點叫品往下一層，用「← 上一步」或「回到這棵樹開頭」返回。
- **從講義跳轉：** 在講義裡點任何叫序樹的叫牌卡，會直接在瀏覽器打開那一步。

瀏覽器會記住上次看的位置；講義練習題的勾選狀態也會存在瀏覽器（localStorage）。

## 檔案結構

```
├── index.html       講義
├── tool.html        叫序瀏覽器
├── learn.html       快速學習頁
├── css/style.css    兩頁共用樣式
└── js/
    ├── data.js      29 棵叫序樹資料
    ├── tool.js      瀏覽器邏輯（搜尋、逐層瀏覽）
    ├── learn.js     快速學習頁（差異卡、測驗、發牌）
    └── lecture.js   講義互動（叫牌卡跳轉、練習題勾選）
```

純靜態網頁，不需要建置。直接用瀏覽器打開 `index.html` 就能在本機看。

## 修改內容

- **改叫序樹：** 編輯 `js/data.js`。每棵樹的欄位：`s` 起始叫序、`n` 名稱、`g` 分組；`c` 是後續叫品陣列，每個叫品有 `b` 叫品、`m` 意義、`c` 再下一層。
- **改講義文字：** 編輯 `index.html`。講義裡叫序樹的叫牌卡用 `data-path` 指向瀏覽器裡的叫序，改叫序時兩邊要一致。

推上 `main` 後，GitHub Pages 會在一兩分鐘內自動更新：

```sh
git add -A && git commit -m "說明" && git push
```

## 資料來源

整理自 Daniel J. Neill 的 Papi SNABU 2K 個人筆記（約 1998–2001，原址 bridgewithdan.com/papi_snabu_2k/），並加上本隊補充。原文是叫序條列，不是正式制度書，有不少空白與作者自標的問號，這些都列在講義第九章。僅供個人研習。
