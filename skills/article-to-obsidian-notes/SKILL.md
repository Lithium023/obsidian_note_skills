---
name: article-to-obsidian-notes
description: Convert web articles, blog posts, X/Twitter threads, or clipped Markdown files into structured Obsidian notes packaged as a ZIP archive, with 100% verbatim full-text archiving, complete fluent Chinese translation for non-Chinese sources, selective local diagram saving, bias/conflict-of-interest notes, attributed AI margin annotations, italicized inline-explained bidirectional links, and a blank user-reflection section. Use when the user asks to turn an article, blog post, essay, or Web Clipper file into an Obsidian note.
---

# article-to-obsidian-notes

Convert an article, essay, or clipped web page into a permanent, scannable Obsidian Markdown note packaged as a `.zip` archive, preserving 100% of the original text and full translation against link rot while adding critical context and leaving reflection space for the user.

## When to Use

- The user shares an article URL, pasted article text, or an Obsidian Web Clipper `.md` file and asks to convert it into an Obsidian note.
- The user wants both 100% verbatim source archiving (against dead links) and structured synthesis.

## Steps

### 1. Gather Source Content and Localize Essential Visuals

- Read the attached clipped Markdown file, pasted text, or fetch the article from the provided URL.
- If a source URL blocks automated access (such as login-walled X/Twitter posts), check for public archives or ask the user to clip/paste the full text rather than fabricating missing paragraphs.
- Strip web clutter such as newsletter signup banners, ads, and decorative cover/meme images.
- **Selective Image Localization**: If the article contains genuinely informative visuals (architecture diagrams, flowcharts, data charts) and shell/download access is available, save them into an `assets/` folder next to the note and reference them via relative paths (`![<description>](assets/<filename>)`).

### 2. Archive 100% Full Source and Complete Translation at the Top

Place the permanent archive right after the YAML Frontmatter and core takeaway callout, wrapped in default-collapsed Obsidian callouts:

- **100% Verbatim Original Text**: Wrap the **entire** original article word-for-word in `> [!note]- 原文全篇留底: <Title> (点击展开)`. Never abridge, merge, or omit paragraphs of the main essay for brevity.
- **Complete Fluent Chinese Translation** (required when the source is non-Chinese): Translate **every paragraph** completely without skipping examples or details, wrapped in `> [!note]- 完整中文精译留底 (点击展开)`. Restore natural first-person subjects, break up long English clauses, and avoid stiff literal translationese.

### 3. Distill According to Article Type

Choose the synthesis depth based on the article's nature:

- **Tutorial / Technical How-To**: Preserve exact steps, commands, parameters, and troubleshooting gotchas with high fidelity; wrap long code blocks (over 15 lines) in collapsed callouts.
- **Opinion / Methodology / Essay**: Extract the core thesis, logical argument chain, comparison tables (for multi-stage frameworks or models), and an actionable checklist without repeating journalistic filler.

### 4. Add Attributed AI Margin Annotations

Keep the author's viewpoints and distilled structure faithful to the source, and insert standalone AI margin annotations directly beneath relevant sections or paragraphs to challenge assumptions, point out overlooked limitations/trade-offs, update outdated claims, or offer cross-domain sparks:

- Use a dedicated Obsidian callout and explicitly name the AI model writing the annotation in the title, for example: `> [!question] AI 旁批（Gemini 4 Hydrogen）`.
- Keep annotations strictly separated from the author's content so the reader always knows what came from the article vs. the AI.
- Exercise restraint: limit to **2 to 5 high-value annotations** per note; never force nitpicks on every paragraph.

### 5. Format for Obsidian and Package Deliverable

- **YAML Frontmatter**: Include `type: 文章笔记`, `domain`, `source`, `author`, `tags`, and `created: YYYY-MM-DD` (omit `status`).
- **Core Takeaway and Author-Stance Callout**: Open with `> [!quote] 核心收获 / 收藏理由` summarizing in 1 to 2 sentences why this article is worth keeping, and add a brief line noting any author bias, promotional intent, or survivorship-bias context when applicable.
- **Italicized Bidirectional Links Without Jargon Rabbit Holes**: Add Obsidian `[[double-links]]` on the **first appearance** of standalone concepts, frameworks, or tools (never inside inline code backticks). Immediately follow any non-self-explanatory term with a concise italicized plain-language explanation inside parentheses (`[[概念]]（*15-20字以内大白话解释*）`) so readers who already know the concept can visually skip it effortlessly.
- **Reflection Prompts + Blank User Section**: Never write the user's takeaways for them. Near the end, add a brief `> [!tip] 思考引子` callout with **2 tailored reflection questions** to spark thought, followed by a blank `## 我的启发` section for the user to fill in themselves.
- **ZIP Archive Delivery**: Always write the complete `.md` file to disk (avoiding chat truncation) and package it together with the `assets/` folder (when images are saved) into a single `.zip` archive (`<note-name>.zip`) for delivery.

## Gotchas

- Never place `[[double-links]]` inside backticks (`` `[[Model]]` ``), as Obsidian renders them as literal code instead of clickable links.
- Ensure every line inside a collapsed callout starts with `> ` (including blank lines as `>`) so Obsidian folds the entire block cleanly.
- Never truncate or summarize away paragraphs inside the original-text or translation archival callouts.
