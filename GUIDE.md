# 維護說明

以下指令都在書庫的根目錄執行，只需要 Python（在 3.10 測試過），不必安裝套件。

## 新增一本書

1. 建立骨架，第一個參數是英文代號，會成為資料夾與 skill 名稱：

   ```powershell
   python tools/books.py new my-topic "我的主題"
   ```

2. 填寫 `books/my-topic/book.json` 的說明，並改寫該書的 `README.md`。
3. 一章一個檔案，檔名以兩位數開頭決定順序，例如 `02-basics.md`。每章第一行是 `# 章名`，接著用 `> ` 寫一句摘要。
4. 更新目錄並檢查連結：

   ```powershell
   python tools/books.py build
   ```

5. 提交並推送，GitHub Pages 會自動更新。

`_sidebar.md`、`llms.txt` 和 `toc` 標記之間的內容由 `build` 產生，不要手動修改。

## 編排方式

讀者第一次接觸該領域，想用這本書做出東西。每章依序是：

1. **這章做出什麼**：一個具體成果。
2. **先懂這些**：只解釋動手前必要的觀念，第一次出現的術語當場說明。
3. **照著做**：有順序的步驟。
4. **範本**：可以直接複製填寫。
5. **檢查表**：判斷做完了沒有。
6. **卡住時**：症狀對應處理方式。
7. **參考資料**：事實與數字的來源。

## 圖片

- 抽象觀念要配上網路找到的真實圖片或圖解，不用 AI 生成的圖。
- 只用授權允許轉載的圖，例如公有領域或創用 CC，並存到該書的 `images/`。
- 圖說要寫出作者、授權與原始頁面連結。

## 本機預覽

```powershell
python -m http.server 8790 --bind 127.0.0.1
```

再開啟 <http://127.0.0.1:8790>。網頁元件從 jsDelivr 載入，所以預覽時需要網路。

## 轉成 skill

```powershell
python tools/books.py skill my-topic
```

結果在 `dist/skills/my-topic/`，內含 `SKILL.md` 與 `references/` 章節。把整個資料夾複製到 `~/.claude/skills/` 就能使用。

- `book.json` 的 `skill_description` 決定 agent 何時啟用這個 skill，要寫清楚適用的主題與情境。
- 想加入操作步驟或判斷準則，就在該書資料夾建立 `skill-notes.md`，內容會放進 `SKILL.md`。

## 公開前檢查

這是公開倉庫，內容、提交紀錄與作者信箱任何人都看得到。不要寫入個資、帳務、密碼或權杖，提交時使用 GitHub 的 noreply 信箱。
