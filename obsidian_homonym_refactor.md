---
name: obsidian-homonym-refactor
description: Interactively audit a local Obsidian vault for duplicate homonym notes across domains and stray bare wikilinks (such as notes pasted from web AI), then safely refactor filenames, wikilinks, and disambiguation hub notes with strict backup, Obsidian-shutdown, dry-run, and GitHub sync checkpoints. Use when the user reports link collisions, duplicate note names, or asks to clean up or disambiguate Obsidian wikilinks.
---

# obsidian-homonym-refactor

Safely audit and refactor cross-domain homonym notes and stray bare wikilinks across a local Obsidian vault using strict interactive checkpoints, backup and GitHub sync guidance, dry-run review, and `type: 消歧入口` hub notes as the self-healing source of truth.

## When to Use

- The user notices duplicate note filenames across different domain folders (for example, two notes named `渲染.md` under editing and programming).
- The user wants to split an existing bare-named concept note into domain-specific branches (`概念（领域）.md`).
- The user wants to run periodic cleanup to catch and fix stray bare wikilinks (`[[概念]]`) pasted from web AI tools that point to existing `type: 消歧入口` hub notes.

## Core Operating Principles

- **Strict Stage Gates**: Never skip a checkpoint or modify any file before the user gives explicit approval.
- **Safety First**: Treat every batch edit as high-stakes. Actively guide the user to quit Obsidian and verify a backup before touching files.
- **Hub Notes as Single Source of Truth**: Use all existing `type: 消歧入口` hub notes in the vault to identify already-disambiguated terms and capture stray bare links.
- **Context Over Blind Replace**: Never run blind global search-and-replace. Determine target domains from folder paths, YAML `domain` / `tags`, and sentence-level context. Escalate uncertain links for human confirmation.

## Workflow Steps

### Stage 0: Safety Pre-Flight Gate (Interactive Guidance)

Before scanning or modifying any files, guide the user through these 3 confirmations step by step:

1. **Confirm Vault Path and Exclusions**:
   - Confirm the root path of the local Obsidian vault and which directories must be **excluded** from scanning or rewriting (default exclusions: `.obsidian/`, `.git/`, `.trash/`, and any prompt, template, or skill directories such as `Templates/` or `Skills/`).

2. **Guide Closing Obsidian (Mandatory)**:
   - Instruct the user to **completely quit the Obsidian desktop app** (not just minimize it), explaining why: Obsidian's built-in "auto-update internal links" can race against external file renames and corrupt wikilinks.
   - If terminal access is available and the user agrees, offer to run a quick read-only process check to confirm Obsidian is closed.
   - Never execute Stage 2 file writes until the user confirms Obsidian is shut down.

3. **Backup and GitHub Sync Guidance (Mandatory)**:
   - Ask the user directly: "你是否已经备份了当前的 Obsidian 仓库？需要我帮你做哪种安全备份？"
   - Offer clear options and wait for the user's choice:
     - **Option A (Git Local Snapshot + Optional GitHub Push)**: Run `git status` in the vault. If Git is initialized, offer to commit all current changes as a pre-refactor restore point (e.g., `backup: snapshot before homonym refactor`), and explicitly ask: "需要我顺便帮你 `git push` 上传到 GitHub 做一份云端备份吗？"
     - **Option B (No Git Yet)**: Offer either to create a timestamped zip archive outside the vault folder (e.g., `vault-backup-YYYYMMDD-HHMM.zip`), or guide the user step by step to initialize Git and connect a private GitHub repository.
     - **Option C (User Already Backed Up)**: Proceed only after the user explicitly confirms they have a verified backup.

### Stage 1: Full-Vault Read-Only Audit (Dry Run)

With **zero file modifications**, scan all Markdown files in the vault (excluding ignored directories) and identify three targets:

1. **Duplicate Filenames**: Multiple `.md` files sharing the same basename across different folders (e.g., `剪辑/渲染.md` and `编程/渲染.md`).
2. **User-Requested Splits**: Specific bare-named notes the user wants to split proactively into `概念（领域）.md`.
3. **Stray Bare Links**: Existing bare wikilinks (`[[概念]]`, `[[概念|...]]`, `[[概念#...]]`) in any regular note that point to a term already represented by an existing `type: 消歧入口` hub note (typically newly pasted notes from web AI).

For every referencing file found, infer the intended domain by inspecting:
- File folder path and YAML `domain` / `tags`
- Surrounding sentence and paragraph context (since a programming note may still reference a video-editing concept as an analogy)

Present a structured **Audit and Refactor Plan** containing:

- **Files to Rename**: Old path -> New path (`概念（领域）.md`) + YAML `aliases` update plan.
- **Disambiguation Hub Notes to Create or Update**: Bare `概念.md` files (`type: 消歧入口`) linking to every active domain branch.
- **Link Rewrite Table**: Columns for `所在文件`, `推断领域`, `原句摘录`, `改写前`, `改写后`, and `置信度` (`高` / `待人工确认`).

**Hard Stop Gate**: List all `[待人工确认]` rows separately at the bottom and ask the user to review them and reply with explicit confirmation (e.g., "确认执行") before proceeding to Stage 2.

### Stage 2: Safe Batch Refactoring Execution

Execute only after receiving explicit user approval (and confirming Obsidian is closed and backup is complete):

1. **Rename Conflicting Concept Notes**:
   - Rename each colliding note to `概念（领域）.md`.
   - Ensure YAML frontmatter retains the bare term in `aliases` so Obsidian Quick Switcher still surfaces it.
   - Ensure a concise `> [!info] 语境界定` callout appears below the H1 title clarifying its domain scope.

2. **Rewrite Wikilinks Across Referencing Notes**:
   Apply these four strict syntax rules without exception:
   - **Exemption Rule**: Never modify text inside fenced code blocks (` ``` `), inline code (`` `...` ``), YAML frontmatter, `type: 消歧入口` hub notes, or excluded template/skill directories.
   - **Standard Prose Format**: Rewrite bare links to `[[概念（领域）|概念]]` so Reading View displays only the clean bare word.
   - **Markdown Table Escaping**: When a link sits inside a Markdown table row (`| ... |`), escape the pipe as `[[概念（领域）\|概念]]` so table columns do not break.
   - **Preserve Custom Aliases and Anchors**:
     - `[[渲染|视频渲染]]` -> `[[渲染（剪辑）|视频渲染]]`
     - `[[渲染#底层逻辑]]` -> `[[渲染（剪辑）#底层逻辑|渲染]]`
     - `[[渲染#底层逻辑|看原理]]` -> `[[渲染（剪辑）#底层逻辑|看原理]]`

3. **Create or Update Disambiguation Hub Notes**:
   - For each disambiguated bare term, create or update `概念.md` (placed in the glossary directory or vault root per user preference) using this minimal structure:

```markdown
---
type: 消歧入口
aliases: [概念]
---

# 概念（消歧导航）

该词在不同领域存在不同含义，请选择对应词条：

- 剪辑：[[概念（剪辑）]]
- 前端：[[概念（前端）]]

> [!tip] 维护说明
> 如果下方“反向链接”面板出现新笔记，说明有新粘贴或手写的文章用了裸双链，下次运行 `obsidian-homonym-refactor` 即可一键归类修复。
```

### Stage 3: Post-Flight Verification and GitHub Sync

1. **Automated Sanity Check**:
   - Re-scan the vault to confirm:
     - Zero unintended bare links to disambiguated terms remain outside hub notes and code blocks.
     - No unescaped pipe symbols broke Markdown table column counts in modified files.

2. **Deliver Execution Report**:
   - Summarize: files renamed, notes updated, total links rewritten, and hub notes created/updated.

3. **Guide User Verification and Final GitHub Sync**:
   - Prompt the user to reopen Obsidian, wait a few seconds for re-indexing, and spot-check 2 to 3 modified links plus the Backlinks panel of a disambiguated note.
   - Ask directly:
     - "打开 Obsidian 抽查一下跳转和显示效果，确认无误后，需要我帮你把这次重构改动提交到 Git 并推送到 GitHub 吗？"
   - Provide the exact one-line rollback method (via `git reset` or restoring the zip backup) in case anything looks unexpected.

## Gotchas

- **Never modify files while Obsidian is open**: Race conditions with Obsidian's internal link updater can double-rewrite links into broken syntax like `[[渲染（剪辑）|渲染（剪辑）|渲染]]`.
- **Never touch code blocks or skill docs**: Examples inside Skill files or technical notes contain literal `[[...]]` syntax that must remain untouched.
- **Never assume folder equals link intent**: Always inspect sentence context before rewriting, and escalate ambiguous analogies during Stage 1.
- **Never push to GitHub silently**: Always verify the target remote/branch and ask explicit permission before running `git push`, ensuring private notes are never accidentally pushed to a public repository.