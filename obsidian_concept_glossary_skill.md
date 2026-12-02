---
name: obsidian-concept-glossary
description: Create high-depth, jargon-free Obsidian concept glossary notes with plain-language analogies, collapsible deep-dive callouts, AI-prompting keywords, italicized inline-explained bidirectional links, and web-verified external resources (Wikipedia, official docs, YouTube, Bilibili, articles). Use when the user asks to explain a technical term, build a concept card, or create an Obsidian glossary/wiki entry.
---

# obsidian-concept-glossary

Generate an Obsidian-ready concept glossary entry that breaks through jargon barriers for learners while equipping them with the decision boundaries, AI-directing keywords, and verified external links needed to apply the concept immediately.

## When to Use

- The user asks to create a glossary entry, wiki card, or concept explanation for Obsidian.
- The user encounters an unfamiliar term in a course, video, or article and asks for a structured breakdown.
- The user wants a concept explained with depth but without falling into a jargon rabbit hole.

## Steps

### 1. Gather Context and Verify External Links

- Identify the target concept, its domain (such as programming, design, video editing, economics, music, or AI), and common Chinese/English aliases for YAML `aliases`.
- Before adding external links in Section 6, search the web to verify every URL is real and accessible, especially Wikipedia pages, official documentation, YouTube video IDs, and Bilibili BV IDs.
- Never guess or fabricate URLs. If a link cannot be verified or web search is unavailable, leave the URL blank and provide suggested search keywords instead.

### 2. Write the Surface Layer Without Jargon Rabbit Holes

- **Section 1 (Plain-Language Explanation)**: Explain what the concept is and what problem it solves using everyday analogies. Do not use unexplained technical terms to explain the target term.
- **Section 2 (When to Use and Pitfalls)**: State concrete scenarios where the concept fits best, where it should be avoided, and common beginner mistakes.
- **Italicized Bidirectional Links Rule**: Wrap standalone tools, protocols, methodologies, or core concepts in Obsidian `[[double-links]]` on their **first appearance** (never inside inline code backticks). Whenever a linked term is not self-explanatory in context, immediately follow it with a concise italicized plain-language explanation inside parentheses (`[[概念]]（*15-20字以内大白话解释*）`) so readers who already know the term can visually skip it effortlessly.

### 3. Add Expandable Depth and Comparisons

- **Section 3 (Collapsible Deep Dive)**: Place underlying design rationale, trade-offs, and 1 to 2 common troubleshooting/failure points inside a collapsed Obsidian callout (`> [!note]- 点击展开: 底层逻辑与核心机制`) so the main page stays scannable. Ensure standalone technical terms introduced here also receive `[[double-links]]` on first appearance with italicized inline plain-language explanations.
- **Section 4 (Comparison Table)**: Compare the concept against 1 to 3 commonly confused alternatives across core differences and selection advice.

### 4. Equip the User to Direct AI and Explore Further

- **Section 5 (AI-Directing Keywords)**: List 3 to 6 core industry keywords/constraints and a copy-ready prompt template for delegating tasks related to this concept to an AI assistant. If a keyword introduces a standalone tool or concept that has **not** appeared in Sections 1 to 4, write it as a clickable `[[double-link]]` (without backticks) followed by a brief italicized explanation in parentheses; keep already-linked terms or literal config keys in inline code backticks.
- **Section 6 (Internal Links and Verified External Resources)**: List 1 to 3 curated links per category (Encyclopedia/Official Docs, YouTube, Bilibili, Deep-Dive Articles), each accompanied by a one-sentence takeaway explaining why it is worth reading or watching.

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

## 1. 一句话人话解释

## 2. 什么时候用 & 什么时候别用

## 3. 深度拆解: 为什么这样设计? (零黑话版)

> [!note]- 点击展开: 底层逻辑与核心机制

## 4. 易混淆概念对比

## 5. 指挥 AI 时的关键词与指令模板

## 6. 关联知识与外源拓展
```

## Gotchas

- Never place `[[double-links]]` inside backticks (`` `[[Docker]]` ``), as Obsidian renders them as literal code rather than clickable links.
- Keep external links curated to 1 to 3 high-signal items per category; avoid dumping unannotated bookmark lists.
- Never invent YouTube watch IDs or Bilibili BV codes from memory; always verify via search or omit the URL.
