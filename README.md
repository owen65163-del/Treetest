# TreeTest Studio — local and remote study workflows

A standalone, dependency-free navigation tree-testing and UX research analytics tool. This update uses the same blue-and-white design family and study workflow as the updated CardSort Studio.

## Deploy or update on GitHub Pages

1. **Recommended: export an analysis JSON backup before updating.**
2. Extract the ZIP and upload all contents to the root of the existing repository, replacing matching files. Keep `index.html`, **`participant.html`**, `app.js`, `tree-core.js`, `analysis-ui.js`, `style.css` and `.nojekyll` at the repository root.
3. If needed, configure Settings → Pages → Deploy from a branch → main → / (root).
4. After deployment, open the public Pages URL to generate links for remote participants. A local file or localhost link cannot be opened on another person's device.

No build command, dependencies, API keys or server are required. Existing analysis records remain in the same browser on the same site origin. Export/import a backup before moving to another origin or browser.

## Mobile layout (v2.2)

- On screens up to 900 CSS pixels wide, the researcher workflow switches to a fixed bottom icon navigation: Study setup, Run test, and Analysis results. The current view is highlighted.
- The compact header, single-column forms, touch-friendly controls, 16 px form inputs, and safe-area spacing are designed for phone browsers. Wide analysis tables scroll inside their own panels.
- The remote participant page remains test-only. While a task is active, the Select location action stays at the bottom for easy access.
- Above 900 px, the desktop top navigation and page layout remain unchanged.

## Researcher workflow

- Opening or refreshing the **normal homepage** starts with an empty Study setup. Old active-study, draft and unfinished-test browser storage is removed; saved **Analysis results** are preserved.
- Select **Blank study**, **Load example study**, or **Import a study**. Import opens a single drop box plus a visible link field: drag/browse for a study JSON file, drag a link, or paste a copied link and click **Import link** (or press Enter). The study opens in editable setup, not the participant test.
- Create a navigation outline (two spaces per nested level), apply the tree, write task prompts, and choose one or more accepted destinations.

### Save — generate study links

- **Edit study link**: reopen a saved definition in editable setup even after refreshing or changing browsers. **Download study JSON**, located in this section, makes an optional editable definition backup.
- **For remote user link**: opens the separate `participant.html` test-only page. Share it with participants. The remote section has only the link-copy action.
- Save the editing link or configuration JSON before closing. Study links contain the study definition, not responses. Unchanged definitions retain their study ID; changes create a new ID to separate incompatible versions.

### Start this study — collect a local test

1. Select **Start this study** to open the test directly on this computer.
2. Select **Begin test**, explore the tree and select a location per task. Use **Skip this task** when unsure, or **Finish with unanswered tasks** to complete early. **Finish without answering** is also available before starting.
3. Select **Save to analysis** and **Open analysis results**. Optional response JSON/CSV exports remain available.
4. Select **Start another response** to test another participant in this session. Refreshing the ordinary site discards the study and unfinished test, but not saved analysis records.

## Remote participant workflow

1. Open the **For remote user link** supplied by the researcher.
2. Complete the tasks (or skip/finish early) in a separate test-only view. There is no researcher setup or analysis interface on this page.
3. At completion select **Download JSON**, then send that file back to the researcher. Nothing is submitted automatically.
4. The researcher opens **Analysis results → Import response files** and imports the returned JSON. Compatible local and remote results merge into the same dataset.

## Unanswered tasks and metrics

- A task skipped while exploring preserves its observed path and elapsed time.
- Finishing early marks unopened tasks as skipped and not started (`unattempted: true`, `duration_ms: null`). They count in submitted task totals and the skipped outcome, but do not create fabricated first clicks, navigation or time. Unopened tasks are excluded from elapsed-time medians and totals. A dash/blank indicates no measured time.
- Success: selected destination is among the accepted destinations.
- Direct success: successful selection using the exact root-to-destination route.
- Directness: a selected location reached without backtracking, correct or not.
- First-click accuracy: initial branch leads to at least one accepted destination.
- The original success, directness and first-click rates retain their denominator of all submitted task records, including skips. Time is elapsed wall-clock time for tasks actually opened.
- Legacy version 1 response files and analysis backups are readable alongside new partial version 2 responses. All six analysis views and JSON/CSV exports support unanswered tasks. The metrics are descriptive, not statistical significance tests.

## Data and privacy

Only saved analysis results persist in browser localStorage. The remote page doesn't read or write researcher analysis data. Analysis is not automatically synced, so export backups regularly.

The static study URL encodes the study definition, **including accepted destinations**. Correct destinations are not displayed in the participant UI, but these links are not passwords or secure examination mechanisms. Do not include confidential information in links or commit participant results to a public repository. Very large definitions may produce long URLs; share them through a channel that preserves the entire URL.

## 中文快速说明

解压 ZIP，将所有文件上传到原 GitHub 仓库根目录并覆盖旧版。务必包含新增的 `participant.html`。更新前建议先备份分析 JSON。

- 手机与窄屏自动使用底部图标导航、单列布局和更适合触控的操作按钮；远程参与者页面仍只显示测试内容。
- 普通主页每次刷新从空白 Study setup 开始，保存的 Analysis 历史研究记录保留。
- Import a study：拖拽文件、拖入链接、粘贴链接或选择研究设置 JSON，导入后可编辑。
- Save：生成 Edit study link（下方可下载研究设置 JSON）与 For remote user link。
- 本地：Start this study → Run test → Save to analysis → Open analysis results。
- 远程：专用链接 → Run test → Download JSON → 将结果发给研究者导入 Analysis。
- 可以逐题跳过，也可以 Finish with unanswered tasks 提前结束；连一题都未作答也可提交。未开始任务计入跳过统计，但不计算虚假的作答时间。
- 同一研究的本地、远程响应可以合并；修改定义后使用新的研究 ID，旧版本分析仍保留。

## Credits

Designed & Built by Hanwen Zhang © 2026. More information: https://owen65163-del.github.io/portfolio/
