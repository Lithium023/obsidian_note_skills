---
name: obsidian-homonym-refactor
description: Interactively audit a local Obsidian vault for cross-domain homonym notes, stray bare wikilinks, and hidden cross-domain semantic link mismatches across three selectable scan modes, then safely refactor filenames, wikilinks, and centralized disambiguation hub notes while preserving uncreated branches as gray ghost links. Use when the user reports link collisions, duplicate note names, mislinked cross-domain concepts, or asks to audit, split, or batch-fix Obsidian wikilinks.
---

# obsidian-homonym-refactor

Safely audit and refactor cross-domain homonym notes, stray bare wikilinks, and hidden cross-domain semantic mismatches across a local Obsidian vault using strict interactive checkpoints, backup and GitHub sync guidance, dry-run review, and centralized `type: 消歧入口` hub notes.

## When to Use

- The user spots a mislinked cross-domain term while reading notes and asks to target-audit and split that specific term (e.g., "专项审查 渲染").
- The user notices duplicate note filenames across different domain folders (e.g., two `渲染.md` files under editing and programming).
- The user wants routine cleanup to catch and fix stray bare wikilinks (`[[概念]]`) pasted from web AI tools that point to existing `type: 消歧入口` hub notes.
- The user wants a deep semantic check to proactively uncover hidden cross-domain link mismatches where a note in one domain accidentally links to a concept note in another domain.

## Core Operating Principles

- **Strict Stage Gates**: Never skip a checkpoint or modify any file before the user gives explicit approval.
- **Safety First**: Treat every batch edit as high-stakes. Actively guide the user to quit Obsidian and verify a backup before touching files.
- **Hub Notes as Single Source of Truth**: Use existing `type: 消歧入口` hub notes to identify already-disambiguated terms and capture stray bare links.
- **Ghost Links Over Empty Placeholders**: When splitting a term reveals a new domain branch with no existing note yet (e.g., `渲染（编程）`), never create an empty placeholder `.md` file. Rewrite references and add the branch in the hub note as a clean gray ghost link (`[[渲染（编程）]]`) so the vault stays clutter-free until the user writes it later.
- **Context Over Blind Replace**: Never run blind global search-and-replace. Determine target domains from folder paths, YAML `domain` / `tags`, and sentence-level context. Escalate uncertain links for human confirmation.

## Workflow Steps

### Stage 0: Safety and Scope Pre-Flight Gate (Interactive Guidance)

Before scanning or modifying any files, guide the user through these 4 confirmations clearly and concisely:

1. **Confirm Vault Path and Exclusions**:
   - Confirm the root path of the local Obsidian vault and excluded directories (defaults: `.obsidian/`, `.git/`, `.trash/`, plus any prompt, template, or skill directories such as `Templates/` or `Skills/`).

2. **Confirm Scan Mode (Smart Routing)**:
   - If the user's request already specifies exact target term(s) (e.g., "专项审查 渲染") or names a scan mode explicitly, lock onto that mode and confirm briefly instead of repeating the full menu.
   - Otherwise, ask the user to choose one of 3 scan modes:
     - **模式 1：专项点名治理** - Scan only the 1 or more specific term(s) named by the user across the vault, split them into domains, and create/update their disambiguation hub notes without touching unrelated notes.
     - **模式 2：轻量日常清洗（默认）** - Scan the full vault structurally for: (a) duplicate filenames across different folders, and (b) stray bare wikilinks pointing to existing `type: 消歧入口` hub notes. Fast with zero false positives.
     - **模式 3：深度语义体检** - Includes everything in Mode 2, plus proactively checks links where the referencing note's `domain` differs from the linked concept note's `domain`, reading sentence context to catch hidden homonym mismatches. Also ask whether the user wants to run Mode 3 across the entire vault or restrict it to specific folder(s) to save time and tokens.

3. **Confirm Disambiguation Hub Note Directory (Ask on First Run in Session)**:
   - Ask the user where `type: 消歧入口` hub notes should be placed.
   - Present the default clearly: `<vault_root>/消歧入口词条/` (inform the user that if this folder does not exist yet, it will be created automatically during Stage 2).
   - If the user provides a custom folder path, honor it. If existing `type: 消歧入口` hub notes are already detected in another folder during scanning, note their current path and confirm whether to keep or consolidate them.

4. **Guide Closing Obsidian and Backup / GitHub Sync (Mandatory)**:
   - Instruct the user to **completely quit the Obsidian desktop app** (not just minimize it), explaining why: Obsidian's built-in "auto-update internal links" can race against external file renames and corrupt wikilinks. If terminal access is available and the user agrees, offer a read-only process check to verify Obsidian is closed.
   - Ask directly: "你是否已经备份了当前的 Obsidian 仓库？需要我帮你做哪种安全备份？"
   - Present options and wait for the user's choice:
     - **Option A (Git Local Snapshot + Optional GitHub Push)**: Inspect `git status`. If Git is initialized, offer to commit all current changes as a restore point (e.g., `backup: snapshot before homonym refactor`), and explicitly ask: "需要我顺便帮你 `git push` 上传到 GitHub 做一份云端备份吗？"
     - **Option B (No Git Yet)**: Offer either to create a timestamped zip backup outside the vault folder (e.g., `vault-backup-YYYYMMDD-HHMM.zip`), or guide the user step by step to initialize Git and connect a private GitHub repository.
     - **Option C (User Already Backed Up)**: Proceed only after the user confirms they have a verified backup.

### Stage 1: Read-Only Audit (Dry Run)

With **zero file modifications**, scan the vault strictly within the confirmed mode and scope:

- **Mode 1 (Targeted Term Refactor)**:
  - Locate any existing note(s) matching the named term(s) and all notes referencing `[[<term>]]`, `[[<term>|...]]`, or `[[<term>#...]]`.
  - Infer the domain of every occurrence using folder path, YAML `domain` / `tags`, and sentence context. Do not pull unrelated terms into the refactor plan.

- **Mode 2 (Lightweight Routine Cleanup)**:
  - Detect multiple `.md` files sharing the same basename across different folders.
  - Detect all stray bare wikilinks pointing to terms already represented by existing `type: 消歧入口` hub notes.

- **Mode 3 (Deep Semantic Audit)**:
  - Perform all Mode 2 checks.
  - Additionally inspect wikilinks where the referencing note's `domain` (from YAML or domain folder) does not match the linked concept note's `domain`.
  - **False-Positive Filtering**: Cross-domain references are frequently legitimate (e.g., an AI note linking to a programming `[[API]]` note, or a video-editing note linking to a hardware `[[GPU]]` note). Read the surrounding sentence and paragraph to verify whether the link is genuinely a homonym mismatch (same word, different domain meaning) before flagging it. Ignore valid cross-domain references.

Present a structured **Audit and Refactor Plan** containing:

- **Files to Rename**: Old path -> New path (`概念（领域）.md`) + YAML `aliases` update plan.
- **Disambiguation Hub Notes to Create or Update**: Target path inside `<hub_dir>/概念.md` (note explicitly if `<hub_dir>` will be newly created).
- **New Branches Kept as Gray Ghost Links**: List newly split branches that have no existing `.md` note yet (confirming no empty files will be created).
- **Link Rewrite Table**: Columns for `所在文件`, `推断领域`, `原句摘录`, `改写前`, `改写后`, and `置信度` (`高` / `待人工确认`).

**Hard Stop Gate**: List all `[待人工确认]` items separately at the bottom and ask the user to review them and reply with explicit confirmation (e.g., "确认执行") before proceeding to Stage 2.

### Stage 2: Safe Batch Refactoring Execution

Execute only after receiving explicit user approval (and confirming Obsidian is closed and backup is complete):

1. **Ensure Hub Directory Exists**:
   - Check whether the confirmed hub directory (default `<vault_root>/消歧入口词条/` or user's custom path) exists; create it if missing.

2. **Rename Existing Conflicting or Split Notes**:
   - Rename each existing bare note being disambiguated to `概念（领域）.md` in its current domain folder.
   - Ensure YAML frontmatter includes the bare term in `aliases` so Obsidian Quick Switcher still surfaces it.
   - Ensure a concise `> [!info] 语境界定` callout appears below the H1 title clarifying its domain scope.
   - **Never create empty placeholder `.md` files** for newly split branches that have no written content yet.

3. **Rewrite Wikilinks Across Referencing Notes**:
   Apply these four strict syntax rules without exception:

   - **Exemption Rule**: Never modify text inside fenced code blocks (` ``` `), inline code (`` `...` ``), YAML frontmatter, `type: 消歧入口` hub notes, or excluded template/skill directories.
   - **Standard Prose Format**: Rewrite bare links to `[[概念（领域）|概念]]` so Reading View displays only the clean bare word.
   - **Markdown Table Escaping**: When a link sits inside a Markdown table row (`| ... |`), escape the pipe as `[[概念（领域）\|概念]]` so table columns do not break.
   - **Preserve Custom Aliases and Anchors**:
     - `[[渲染|视频渲染]]` -> `[[渲染（剪辑）|视频渲染]]`
     - `[[渲染#底层逻辑]]` -> `[[渲染（剪辑）#底层逻辑|渲染]]`
     - `[[渲染#底层逻辑|看原理]]` -> `[[渲染（剪辑）#底层逻辑|看原理]]`

4. **Create or Update Disambiguation Hub Notes**:
   - Inside the confirmed hub directory (default `消歧入口词条/`), create or update `概念.md` using this minimal structure (listing both existing branches and uncreated gray ghost-link branches):

```markdown
---
type: 消歧入口
aliases: [概念]
---

# 概念（消歧导航）

该词在不同领域存在不同含义，请选择对应词条：

- 剪辑：[[概念（剪辑）]]
- 编程：[[概念（编程）]]

> [!tip] 维护说明
> 如果下方“反向链接”面板出现新笔记，说明有新粘贴或手写的文章用了裸双链，下次运行 `obsidian-homonym-refactor` 即可一键归类修复。
```

### Stage 3: Post-Flight Verification and GitHub Sync

1. **Automated Sanity Check**:
   - Re-scan the modified scope to verify:
     - Zero unintended bare links to refactored terms remain outside hub notes and code blocks.
     - No unescaped pipe symbols broke Markdown table column counts in modified files.
     - No unintended empty placeholder `.md` files were created for uncreated branches.

2. **Deliver Execution Report**:
   - Summarize: scan mode executed, hub directory used (and whether newly created), files renamed, notes updated, total links rewritten, hub notes created/updated, and a concise list of newly created gray ghost-link branches (e.g., `[[渲染（编程）]]`) ready for the user to flesh out later using `obsidian-concept-glossary`.

3. **Guide User Verification and Final GitHub Sync**:
   - Prompt the user to reopen Obsidian, wait a few seconds for re-indexing, and spot-check 2 to 3 modified links plus the Backlinks panel of a disambiguated note or hub note.
   - Ask directly: "打开 Obsidian 抽查一下跳转和显示效果，确认无误后，需要我帮你把这次重构改动提交到 Git 并推送到 GitHub 吗？"
   - Provide the exact rollback method (via `git reset` or restoring the zip backup) in case anything looks unexpected.

## Gotchas

- **Never modify files while Obsidian is open**: Race conditions with Obsidian's internal link updater can double-rewrite links into broken syntax like `[[渲染（剪辑）|渲染（剪辑）|渲染]]`.
- **Never touch code blocks or skill docs**: Examples inside Skill files or technical notes contain literal `[[...]]` syntax that must remain untouched.
- **Never create empty placeholder `.md` files**: Always leave uncreated domain branches as gray ghost links so the vault stays clean until content is genuinely written.
- **Never flag valid cross-domain references in Mode 3**: Always verify sentence context before calling a cross-domain link a homonym error.
- **Never push to GitHub silently**: Always confirm the target remote and branch and ask explicit permission before running `git push`, ensuring private notes are never pushed to a public repository by mistake.
