# 第 9 章　改善、更換與停用

> 表現不好時，先找原因再修；修不好就換，不需要了就乾淨地關掉。

## 這章做出什麼

一份兩週改善計畫，以及一張停用清單。

## 先懂這些

員工表現不如預期時，主管可能會訂**績效改善計畫**，寫明要改善什麼、期限，以及沒有改善的結果 [[1]](https://openstax.org/books/introduction-business/pages/8-5-performance-planning-and-evaluation)。AI 也適用同樣的格式，只是要改的是指示、資料、工具或流程，不是它的態度。

![計畫、執行、檢查、行動四個步驟組成的循環](images/pdca.png)

*圖：PDCA 循環。Plan 計畫、Do 執行、Check 檢查、Act 行動，然後回到計畫。作者 Karn-b（Karn Bulsuk），[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，[原始頁面](https://commons.wikimedia.org/wiki/File:PDCA_Cycle.svg)，已轉為 PNG。*

**PDCA** 是持續改善流程的方法 [[2]](https://en.wikipedia.org/wiki/PDCA)。用在 AI 上，就是一次改一個地方，重跑測驗，有效才留下。

### 先找對原因

| 看到的問題 | 可能的原因 | 先改 |
| --- | --- | --- |
| 答案和規定不符 | 文件過期或沒讀到 | 資料 |
| 該停下來卻繼續回答 | 停止條件不清楚 | 指示與範例 |
| 每次結果差很多 | 標準太模糊 | 完成標準 |
| 指示都對，仍然做不到 | 工具能力不足 | 換模型或改由人做 |
| 錯誤被寄出去了 | 檢查太趕或太鬆 | 人工流程 |

### 停用也是管理的一部分

供應商可能讓舊模型退役。以 Anthropic 為例，模型退役後，對它的請求會失敗，官方會提供建議的替代模型 [[3]](https://docs.claude.com/en/docs/about-claude/model-deprecations)。所以要保留測驗題，換模型時才能很快知道能不能用。

NIST 的框架也把安全地停用 AI 系統列為治理項目，並要求事先分配好責任 [[4]](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)。沒關好的帳號會繼續扣款，也可能繼續讀得到你的資料。

## 照著做

1. **先降低權限。** 發生嚴重錯誤時，退回「草擬」或直接暫停。
2. **從錯誤紀錄找出最常見的原因。** 一次只處理一種。
3. **寫兩週改善計畫。** 先寫好通過和停用的條件。
4. **改一個地方，重跑測驗。** 舊題和新題都要跑。
5. **決定留下、更換或停用。** 更換時，回到[第 4 章](04-selection.md)比較。
6. **並行一小段時間。** 新舊工具做同一批工作，確認後再切換。
7. **照停用清單關閉。** 每一項都寫上完成日期。

## 範本

改善計畫：

```text
AI 與任務：客服草稿工具，學員來信回覆
問題與證據：本月 30 封中漏標 2 封投訴
推測原因：停止條件只寫「投訴」，沒有舉例
這次只改：在指示中加入三個投訴的例子
通過條件：舊題全部維持通過，10 題新投訴題全部找出
期限：兩週　負責人：小哲
沒通過時：分類步驟改回人工，AI 只寫草稿
```

停用清單：

| 項目 | 要做什麼 | 完成日期 |
| --- | --- | --- |
| 工作 | 指定由誰或哪個工具接手 | ＿＿ |
| 知識 | 匯出指示、範例、測驗題和錯誤紀錄 | ＿＿ |
| 權限 | 移除連接的信箱、雲端硬碟和金鑰 | ＿＿ |
| 資料 | 依規定保留或刪除，確認供應商的刪除方式 | ＿＿ |
| 費用 | 取消訂閱，確認下期沒有扣款 | ＿＿ |
| 通知 | 告訴使用的人何時停止、改用什麼 | ＿＿ |

## 檢查表

- [ ] 改善計畫一次只改一個地方
- [ ] 通過和停用的條件在開始前就寫好
- [ ] 換模型前重跑過完整測驗
- [ ] 停用後確認權限已移除、沒有再扣款
- [ ] 清單上的 AI 狀態已更新

## 卡住時

| 狀況 | 做法 |
| --- | --- |
| 改好一題又壞另一題 | 回到上一版，刪掉互相衝突的規則 |
| 捨不得停用，因為花了很多時間 | 只看下個月的成本和效果，已花的時間拿不回來 |
| 沒人記得當初怎麼設定的 | 從現在開始，每次修改都記日期、內容和原因 |

## 參考資料

1. OpenStax，[Introduction to Business 8.5](https://openstax.org/books/introduction-business/pages/8-5-performance-planning-and-evaluation)。
2. 維基百科，[PDCA](https://en.wikipedia.org/wiki/PDCA)。
3. Anthropic，[Model deprecations](https://docs.claude.com/en/docs/about-claude/model-deprecations)。
4. NIST，[AI Risk Management Framework Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)，Govern 1.7 與 Manage 2.4。
