# 第 1 章　借方法，不借身分

> 用管人的方法管理 AI 的工作，但不把 AI 當員工，責任一直留在人身上。

## 這章做出什麼

一張「人資與 AI 對照表」，以及一句寫明負責人的管理原則。

## 先懂這些

### 人力資源管理在做什麼

**人力資源管理**（簡稱人資）是招募、培養、激勵和評估員工，以達成組織目標的過程。教科書把它排成有順序的步驟：先分析工作，再招募、選才、訓練、考核和給薪 [[1]](https://openstax.org/books/introduction-business/pages/8-1-achieving-high-performance-through-human-resources-management)。

![人資流程圖，從策略與工作分析，經過招募、選才、訓練、考核、薪酬，到留任與離職](images/hr-process.png)

*圖：人力資源管理流程。由上而下是策略、工作分析與人力規劃、招募、選才、訓練、考核、薪酬，最後是成果與留任或離職。作者 Rice University, OpenStax，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，[原始頁面](https://openstax.org/books/introduction-business/pages/8-1-achieving-high-performance-through-human-resources-management)，已縮小。*

### AI 資源是什麼

本書說的 **AI 資源**，是你能調度的這些東西：

- **模型**：產生文字、圖片或程式碼的 AI 本體。
- **AI 工具**：包著模型的產品，例如聊天網站或會議紀錄軟體。
- **agent**：能自己使用工具、分好幾步完成工作的 AI。
- **額度**：訂閱費、使用次數和 token。token 是模型計算文字用量的單位。

管理 AI 會遇到的問題，人資大多處理過：

| 人資的做法 | 用在 AI 上 | 章節 |
| --- | --- | --- |
| 人力規劃 | 盤點工作和手上的 AI | [2](02-inventory.md) |
| 工作分析、職務說明書 | 拆解工作，寫任務說明書 | [3](03-job-analysis.md) |
| 選才 | 用實際工作測試模型 | [4](04-selection.md) |
| 新人訓練 | 準備指示、資料和範例 | [5](05-onboarding.md) |
| 授權與監督 | 設定權限和人工核准 | [6](06-authority.md) |
| 績效考核 | 抽查品質，記錄錯誤 | [7](07-performance.md) |
| 薪酬與預算 | 計算每件成果的成本 | [8](08-cost.md) |
| 改善計畫、離職 | 修正、更換或停用 | [9](09-improve-retire.md) |

### 哪些地方不能照搬

把 AI 稱為「員工」看起來方便，卻可能讓人檢查得更鬆。

研究者請 1,261 位人資與財務主管檢查含有錯誤的文件，並告訴他們文件來自 AI 工具、人類同事或「AI 同事」。整體來看，各組差異很小。但在**公司已經有 AI 員工**的主管中，聽到文件來自「AI 同事」的人，檢查力道比聽到「AI 工具」的人低 16%，也更常把責任推給 AI [[2]](https://ide.mit.edu/?p=46951)。

也有學者主張用管理員工的方式管理 AI，理由是角色、界線和考核會更清楚。不過，這項主張同樣要求由人負責監督和風險 [[3]](https://www.hks.harvard.edu/centers/mrcbg/programs/growthpolicy/create-onboarding-plan-ai-agents)。

本書取兩邊的交集：**借用方法，不借用身分**。

| 可以借用 | 不能照搬 |
| --- | --- |
| 寫清楚職責和標準 | 用「它犯了錯」代替「誰沒檢查」 |
| 先測試再使用 | 相信它的自我介紹或自信語氣 |
| 從小權限開始 | 認為它做久了就值得信任 |
| 定期考核 | 用獎勵或責備來激勵它 |

## 照著做

1. **列出你正在用的 AI。** 先寫三個就好。
2. **替每個 AI 寫一位負責人。** 要寫真人的名字，不能寫「AI」或「大家」。
3. **改掉稱呼。** 用功能命名，例如「客服草稿工具」，不要取人名。
4. **圈出最痛的一項。** 在上面的對照表選一列，先讀那一章。
5. **寫下管理原則。** 用下面的範本，貼在團隊看得到的地方。

## 範本

```text
我們的 AI 管理原則

1. ＿＿＿＿（AI 工具）負責產出＿＿＿＿，不負責最後決定。
2. 產出的對錯由＿＿＿＿（人名）負責。
3. 沒有經過＿＿＿＿（人名）確認，不得＿＿＿＿（寄出、公開、付款、刪除）。
4. 出錯時，先問「流程哪裡沒擋住」，再問「AI 為什麼這樣寫」。
```

範例：

```text
1. 客服草稿工具負責產出回信草稿，不負責最後決定。
2. 回信的對錯由小哲負責。
3. 沒有經過小哲確認，不得寄出。
4. 出錯時，先問「流程哪裡沒擋住」，再問「AI 為什麼這樣寫」。
```

## 檢查表

- [ ] 每個 AI 都有一位真人負責
- [ ] AI 用功能命名，沒有取人名
- [ ] 團隊知道哪些動作一定要由人確認
- [ ] 說得出人資和 AI 管理的一個不同

## 卡住時

| 狀況 | 做法 |
| --- | --- |
| 只有自己一個人用 | 負責人就是你，照樣寫下哪些動作要停下來確認 |
| 沒人願意當負責人 | 先不要讓這個 AI 接觸客戶、金錢或正式文件 |
| 團隊已經替 AI 取了名字 | 不必爭論，在每份產出旁加上真人負責人 |

## 參考資料

1. OpenStax，[Introduction to Business 8.1](https://openstax.org/books/introduction-business/pages/8-1-achieving-high-performance-through-human-resources-management)。
2. MIT Initiative on the Digital Economy，[Adding AI to the Org Chart? Do It with Intention](https://ide.mit.edu/?p=46951)。介紹 Emma Wiles 等人的研究。
3. Harvard Kennedy School，[Create an Onboarding Plan for AI Agents](https://www.hks.harvard.edu/centers/mrcbg/programs/growthpolicy/create-onboarding-plan-ai-agents)，2026。Joseph Fuller 文章的摘要。
