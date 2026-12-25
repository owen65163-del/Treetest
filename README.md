# TreeTest Studio

A standalone, buildless HTML/CSS/JavaScript tree-testing tool. It uses the same blue-and-white design family as CardSort Studio.

## Deploy to GitHub Pages

1. Extract the ZIP and upload the files to the root of a new GitHub repository. Keep `index.html` at the root.
2. Open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. Once deployment completes, open the Pages URL. No dependencies, API keys, or server are required.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Workflow

- **Study setup:** create a navigation outline (two spaces per level), apply it, create task prompts, and select one or more accepted destinations. The example study contains the UTM Bike Share navigation and tasks; the import panel also accepts compatible TreeTest Studio and treetestr links.
- **Run test:** navigate the tree, backtrack as needed, select a destination, or skip. Accepted destinations are not shown in the participant interface. JSON and CSV export are available on completion.
- **Analysis results:** save a completed response directly or drag in multiple JSON response files. Incompatible study definitions are kept in separate datasets, and duplicate response IDs are skipped. Export a complete analysis JSON backup, task-level CSVs, first-click counts, navigation paths, participant outcomes, and raw task attempts.

## Metrics

- Success: final selected location belongs to the task's accepted destinations.
- Direct success: success with the exact root-to-destination navigation path.
- Directness: any final selection reached without backtracking, even if incorrect.
- First-click accuracy: first selected branch can lead to at least one accepted destination.
- Skips are included in total attempts, unsuccessful and not direct.
- Time is elapsed wall-clock time (including pauses); backtracks count return actions.
- The analysis is descriptive, not a statistical significance test.

## Data and privacy

The app stores data in browser localStorage. No service receives participant results automatically. Ask participants to send their exported JSON files to the researcher; import them in the analysis workspace. The static study link contains the study definition including accepted destinations, and is not intended for secure examinations. Share links do not include existing participant responses. This source package contains the example study and clearly marked synthetic demo results only, not real participant results or credentials. Export JSON backups regularly; localStorage is limited and may be cleared.

The interface includes semantic controls, visible focus, keyboard navigation, clear text and colour contrast, but has not been formally audited for WCAG conformance.

## 中文部署

解压后将文件上传到 GitHub 仓库根目录，进入 Settings → Pages，选择 main 分支与 / (root)，保存即可。参与者完成测试后导出 JSON，研究者在 Analysis results 批量导入分析。
