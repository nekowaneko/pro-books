# 第 7 章　追蹤人從哪裡來

> 替每個連結加上標籤，才知道是哪個平台、哪篇內容帶來行動。

## 這章做出什麼

一組帶標籤的網址，以及一張每週填寫的數據表。

## 先懂這些

網站分析是一條流程：收集資料、整理成資訊、訂出要看的指標、再決定怎麼做。

![網站分析的四個步驟：收集、處理、建立指標、擬定策略](images/analytics-steps.png)

*圖：網站分析的四個步驟，由左到右是收集資料、整理資訊、建立關鍵指標、擬定策略。作者 Researcher9999，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，[原始頁面](https://commons.wikimedia.org/wiki/File:Basic_Steps_of_Web_Analytics_Process.png)，已縮小。*

**UTM** 是加在網址後面的標籤，像包裹上的寄件標籤。Google Analytics 會讀取它，告訴你訪客來自哪裡。Google 要求每次都填前三項 [[1]](https://support.google.com/analytics/answer/10917952?hl=en)：

| 參數 | 意思 | 範例 |
| --- | --- | --- |
| `utm_source` | 哪個平台 | `instagram` |
| `utm_medium` | 哪種管道 | `social` |
| `utm_campaign` | 哪個活動 | `2027-01-beginner` |
| `utm_content` | 哪一個版本（選填） | `bio`、`reel-03` |

大小寫會被當成不同的值，所以一律用小寫。同一個平台也只用一種寫法。

## 照著做

1. **訂命名規則。** 只用小寫英文、數字和連字號，寫在數據表最上方。
2. **組出網址。** 第一個參數前用 `?`，後面用 `&` 連接：

   ```text
   https://example.com/class?utm_source=instagram&utm_medium=social&utm_campaign=2027-01-beginner&utm_content=bio
   ```

3. **自己點一次。** 確認頁面能開，再到分析工具確認有看到這次造訪。
4. **記錄網址。** 每個位置使用不同的 `utm_content`。
5. **每週同一時間填表。** 只填五個數字，不要每小時查看。

不要把姓名、信箱或電話放進網址，因為網址會被瀏覽器和分析工具記錄。

沒有分析工具時，有兩種替代做法：在報名表加一題「你從哪裡知道我們？」，或讓不同平台使用不同的優惠碼。

## 範本

| 週次 | 觀看 | 檔案瀏覽 | 連結點擊 | 完成動作 | 掉最多的一步 |
| --- | --- | --- | --- | --- | --- |
| 第 1 週 | ＿＿ | ＿＿ | ＿＿ | ＿＿ | ＿＿ |
| 第 2 週 | ＿＿ | ＿＿ | ＿＿ | ＿＿ | ＿＿ |

| 用途 | 完整網址 | `utm_content` | 建立日期 |
| --- | --- | --- | --- |
| 個人檔案 | ＿＿ | `bio` | ＿＿ |
| 活動傳單 | ＿＿ | `flyer` | ＿＿ |

## 檢查表

- [ ] 每個網址都有前三個參數
- [ ] 全部小寫，命名方式一致
- [ ] 用手機測試過每個網址
- [ ] 網址裡沒有個資

## 卡住時

| 狀況 | 做法 |
| --- | --- |
| 報表出現 `(not set)` | 檢查是否漏填參數 |
| 同一平台分成兩列 | 檢查大小寫或別名，例如 `ig` 和 `instagram` |
| 平台點擊數和網站造訪數不同 | 兩邊計算方式不同，各自看趨勢，不要直接相減 |

## 參考資料

1. Google Analytics 說明，[URL builders: Collect campaign data with custom URLs](https://support.google.com/analytics/answer/10917952?hl=en)。
