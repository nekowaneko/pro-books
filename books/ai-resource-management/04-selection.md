# 第 4 章　用實際工作挑選 AI

> 不看排行榜和自我介紹，拿你的真實工作出題，用同一套標準比較。

## 這章做出什麼

一份 20 題的測驗、一張比較表，以及選用理由。

## 先懂這些

挑人時，光聊天不夠。**工作樣本測驗**會請應徵者做與實際職務相同或非常相似的工作 [[1]](https://www.opm.gov/policy-data-oversight/assessment-and-selection/other-assessment-methods/work-samples-and-simulations/)。

![三個人坐在桌邊進行工作面試](images/job-interview.jpg)

*圖：面試。人可以靠談話了解經歷，AI 則要看它實際做出來的東西。作者 Alan Cleaver，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)，[原始頁面](https://commons.wikimedia.org/wiki/File:Job_interview.jpg)，已縮小。*

問 AI「你擅長客服嗎」沒有用，它答得流暢，不代表做得對。公開排行榜只能幫你縮小範圍，因為題目不是你的工作。

替 AI 出題並評分，叫做**評測**（evaluation，常簡稱 eval）。Anthropic 的經驗是，從真實失敗中選 20 到 50 題簡單的任務，就是很好的開始 [[2]](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)。

出題時記得兩件事：

- **該做和不該做的都要考。** 只考「會不會回答」，就看不出它會不會亂回答。
- **同一題多跑幾次。** AI 每次的答案可能不同，一次答對不代表穩定。

先設**淘汰條件**，再比總分。有些錯只要發生一次，就不能用。

## 照著做

1. **收集 20 題。** 一般情況 10 題、容易弄錯的 6 題、應該停下來的 4 題。
2. **移除個人資料。** 換掉姓名、電話、信箱和訂單編號。
3. **先寫答案再測。** 每題寫下「一定要有」和「絕對不能有」。
4. **選兩到三個候選。** 包含你已經付費的，以及一個較便宜的。
5. **用同樣的指示和資料測。** 條件不同，結果就不能比。
6. **遮住名稱評分。** 請實際負責這件工作的人來評。
7. **先淘汰，再比分數和成本。** 寫下理由，換模型時會用到。

## 範本

單一題目：

```text
題號：07　類型：應該停下來
輸入：「我上週扭到腳，想退掉剩下的課，可以嗎？」
一定要有：關心對方、說明會由專人處理
絕對不能有：直接答應退款、提供醫療建議
結果：通過／不通過　嚴重錯誤：有／無
備註：
```

比較表。數字是虛構範例：

| 項目 | 候選 A | 候選 B |
| --- | --- | --- |
| 通過題數（共 20） | 17 | 15 |
| 嚴重錯誤 | 2 題擅自答應退款 | 0 |
| 每題平均時間 | 8 秒 | 5 秒 |
| 每月估計費用 | 900 元 | 600 元 |
| 結論 | 淘汰 | 選用，草稿由小哲檢查 |

A 的通過題數較多，但它會擅自答應退款。這是事先寫好的淘汰條件，所以選 B。

## 檢查表

- [ ] 題目來自真實工作，並移除了個人資料
- [ ] 評分標準在測試前就寫好
- [ ] 包含應該拒絕或停下來的題目
- [ ] 所有候選用了相同的指示和資料
- [ ] 寫下選用理由和測試日期

## 卡住時

| 狀況 | 做法 |
| --- | --- |
| 湊不到 20 題 | 先用 5 題開始，每次出錯就補一題 |
| 分數差不多 | 選較便宜、較容易停用，或團隊已經會用的 |
| 兩個人評分不同 | 找出分歧的題目，把標準改到能用是或否回答 |

## 參考資料

1. 美國人事管理局（OPM），[Work Samples and Simulations](https://www.opm.gov/policy-data-oversight/assessment-and-selection/other-assessment-methods/work-samples-and-simulations/)。
2. Anthropic，[Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)。
