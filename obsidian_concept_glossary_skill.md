---
name: obsidian-concept-glossary
description: Create high-depth, jargon-free Obsidian concept glossary notes across multiple disciplines with plain-language analogies, scope disambiguation, collapsible deep-dive callouts (with Mermaid diagrams and minimal real-world examples), canonical bidirectional links, AI-prompting keywords, and web-verified external resources. Use when the user asks to explain a technical or domain term, build a concept card, or create an Obsidian glossary/wiki entry.
---

# obsidian-concept-glossary

Generate an Obsidian-ready concept glossary entry that breaks through jargon barriers for learners while equipping them with visual intuition, decision boundaries, AI-directing keywords, and verified external links needed to apply the concept immediately.

## When to Use

- The user asks to create a glossary entry, wiki card, or concept explanation for Obsidian.
- The user encounters an unfamiliar term in a course, video, or article and asks for a structured breakdown.
- The user wants a concept explained with depth across programming, AI, design, video editing, economics, music, or general domains without falling into a jargon rabbit hole.

## Steps

### 1. Gather Context, Disambiguate Scope, and Verify External Links

- Identify the target concept, its primary `domain` (e.g., 编程, AI, 设计, 剪辑, 经济, 音乐), and common Chinese/English aliases for YAML `aliases`.
- **Homonym and Scope Disambiguation**: Check whether the term carries different meanings across disciplines (e.g., 渲染 in video editing vs. web frontend; 采样 in audio vs. statistics/AI; 压缩 in audio dynamics vs. file/video encoding; 杠杆 in finance vs. physics). If ambiguous or multi-layered, anchor `domain` in YAML and add a concise one-line `> [!info] 语境界定` callout immediately below `# <Concept>` clarifying the exact scope of this note and distinguishing sibling meanings. Omit this callout if the term is unambiguous.
- **Note Title Rule**: Unless the target concept appears in the optional "Known Disambiguated Terms" list at the bottom of this skill, keep the title and links as clean bare names (`# 渲染`). If it is listed there, title the note as `# 概念（领域）` and include the bare term in YAML `aliases`.
- Before adding external links in Section 6, search the web to verify every URL is real and accessible, especially Wikipedia pages, official documentation, YouTube video IDs, and Bilibili BV IDs.
- Never guess or fabricate URLs. If a link cannot be verified or web search is unavailable, leave the URL blank and provide suggested search keywords instead.

### 2. Write the Surface Layer Without Jargon Rabbit Holes

- **Section 1 (Plain-Language Explanation)**: Explain what the concept is and what problem it solves using everyday analogies. Do not use unexplained technical terms to explain the target term.
- **Section 2 (When to Use and Pitfalls)**: State concrete scenarios where the concept fits best, where it should be avoided, and common beginner mistakes.
- **Canonical Bidirectional Links and Clean Backtick Rules (Apply Across Sections 1 to 5)**:
  - **Canonical naming**: Wrap standalone, glossary-worthy concepts in Obsidian `[[double-links]]` using clean standard names without redundant modifier suffixes (e.g., write `[[REST]]` instead of `[[RESTful 风格]]`, `[[OpenAPI]]` instead of `[[OpenAPI 规范]]`, `[[EQ]]` instead of `[[EQ 均衡调节]]`).
  - **Stateless default vs. known homonyms**: By default, write clean bare links (`[[概念]]`) without guessing domain suffixes. Only when a term is explicitly listed in the optional "Known Disambiguated Terms" section below, format it as `[[概念（领域）|概念]]` in normal prose and `[[概念（领域）\|概念]]` inside Markdown tables.
  - **First appearance only and link cap**: Link each standalone concept **only on its first appearance** in body prose (Sections 1 to 5), and refer to it in plain text thereafter. Keep total unique links in Sections 1 to 5 to **8 to 12 high-value concepts** to prevent vault bloat.
  - **Inline italicized explanation**: Whenever a linked term is not self-explanatory in context, immediately follow it with a concise italicized plain-language explanation inside parentheses (`[[概念]]（*15-20字以内大白话解释*）`) so readers who already know the term can visually skip it effortlessly.
  - **Clean backtick rule**: Never wrap `[[double-links]]` in backticks, and never force already-linked conceptual terms into backticks. Reserve inline code backticks strictly for literal code snippets, config keys, HTTP methods/status codes, CLI commands, parameter values, or keyboard shortcuts.

### 3. Add Expandable Depth, Visuals, Real Examples, and Comparisons

- **Section 3 (Collapsible Deep Dive)**: Place deeper intuition and mechanics inside a collapsed Obsidian callout (`> [!note]- 点击展开: 底层逻辑与核心机制`) so the main page stays scannable:
  - **Minimalist Mermaid Diagram**: At the top of the callout (whenever workflow, interaction, or hierarchy benefits from visualization), include a clean **6 to 10 line Obsidian-native `mermaid` diagram** (`flowchart LR` or `sequenceDiagram`) with concise labels.
  - **Minimal Real-World Example**: Immediately bridge the analogy to reality with a compact, concrete specimen (e.g., a 5 to 8 line HTTP/JSON exchange for programming, specific parameter numbers for audio/video/design, or a 3-line numerical calculation for economics).
  - **Cross-Domain Adaptation for Depth and Pitfalls**:
    - **编程 / AI**: Cover underlying design rationale, engineering trade-offs, and 1 to 2 common failure/troubleshooting points.
    - **设计 / 剪辑**: Cover visual/perceptual principles, aesthetic trade-offs, and 1 to 2 **审美与技术红线** (concrete standards to distinguish amateur mistakes from professional execution).
    - **经济 / 音乐 / 其他领域**: Cover core cause-and-effect mechanics, real-world constraints, and 1 to 2 **典型现实案例、听觉/感官辨识特征或常见误读**.
- **Section 4 (Comparison Table)**: Compare the concept against 1 to 3 commonly confused alternatives across core differences and selection advice.

### 4. Equip the User to Direct AI and Explore Further

- **Section 5 (AI-Directing Keywords and Prompt Template)**: List 3 to 6 core industry keywords/constraints and a copy-ready prompt template adapted to the concept's domain:
  - **编程 / AI**: Architecture/engineering constraints + code or system-design prompt template.
  - **设计 / 剪辑**: Aesthetic/parameter terminology + critique, workflow, or refinement prompt template.
  - **经济 / 音乐 / 其他领域**: Analytical frameworks/dimensions + case simulation, breakdown, or comparative analysis prompt template.
  - Follow the unified link and backtick rules from Step 2.
- **Section 6 (Internal Links and Verified External Resources)**: Summarize key related `[[internal links]]` for vault navigation, then list 1 to 3 curated links per category (Encyclopedia/Official Docs, YouTube, Bilibili, Deep-Dive Articles), each accompanied by a one-sentence takeaway explaining why it is worth reading or watching.

## Output Template

Use this structure for the generated `.md` note:

```markdown
---
type: 概念词典
domain: <domain>
aliases: [<aliases>]
created: YYYY-MM-DD
---

# <Concept>

> [!info] 语境界定
> （仅当概念跨领域重名或存在多层含义时保留，用 1 句话界定本文范围）

## 1. 一句话人话解释

## 2. 什么时候用 & 什么时候别用

## 3. 深度拆解: 为什么这样设计? (零黑话版)

> [!note]- 点击展开: 底层逻辑与核心机制
> （优先放 6–10 行 Mermaid 极简图 + 最小真实案例，再展开底层逻辑、代价取舍与分学科实战要点）

## 4. 易混淆概念对比

## 5. 指挥 AI 时的关键词与指令模板

## 6. 关联知识与外源拓展
```

## Optional: Known Disambiguated Terms

Leave this empty if you rely on periodic local vault cleanup. If you paste the one-line sync summary generated by `obsidian-homonym-refactor` below, apply `[[概念（领域）|概念]]` (or `[[概念（领域）\|概念]]` in tables) whenever referencing those listed terms:

- 已消歧词表：（暂空，可随时粘贴更新）

## Gotchas

- Never place `[[double-links]]` inside backticks (`` `[[Docker]]` ``), as Obsidian renders them as literal code rather than clickable links.
- Never bloat `[[double-links]]` with trailing modifiers (`[[RESTful 风格]]` -> `[[REST]]`) or exceed ~12 unique links in Sections 1 to 5.
- When embedding a `mermaid` or code block inside an Obsidian callout, prefix every line with `> ` and avoid unescaped brackets or colons inside Mermaid node text.
- When using piped aliases inside a Markdown table, always escape the pipe (`[[渲染（剪辑）\|渲染]]`) so table columns stay intact.
- Keep external links curated to 1 to 3 high-signal items per category; never invent YouTube watch IDs or Bilibili BV codes from memory.