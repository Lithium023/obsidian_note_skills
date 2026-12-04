---
name: video-to-obsidian-notes
description: Convert tutorial videos and SRT transcripts into high-fidelity, high-retention Obsidian Markdown notes packaged as a ZIP archive (Markdown + assets/ screenshots), featuring verified ffmpeg frame capture, upfront mental models, visual disambiguation, engineering-focused AI margin annotations, quick-reference & troubleshooting tables, micro-practice checklists, and collapsible active-recall self-tests. Use when the user asks to turn a video, screen recording, or video plus SRT/transcript into an Obsidian note or detailed Markdown study note.
---

# video-to-obsidian-notes

Convert a tutorial or screen-demo video paired with its SRT transcript into a complete, high-fidelity, high-retention Obsidian Markdown note packaged with its `assets/` screenshots in a `.zip` archive—resolving vague visual references, verifying every screenshot, surfacing engineering gaps via attributed AI margin notes, and closing the loop from passive reading to active mastery.

## When to Use

- The user provides a video file (or video path) and an SRT transcript to turn into an Obsidian Markdown note.
- The user wants high-fidelity note reconstruction from a software demo, coding tutorial, or lecture without aggressive summarization.
- The user asks to resolve spoken deictic references ("click here", "change this") using the video frames and retain actionable study aids for future review.

## Steps

### 1. Gather Inputs and Scope

Confirm or infer from the user's request:

- **Video source**: Local video file path (for `ffmpeg` frame extraction) or uploaded video.
- **SRT transcript**: Timestamped subtitle text. Prefer SRT over plain TXT so visual checks align accurately with timestamps.
- **Video type** (used to trigger study-ROI modules on demand without bloating every note):
  - **Hands-on / Coding / Software tutorial**: Enable Mental Model + Quick-Reference Cheatsheet + Troubleshooting Table + 5-Minute Micro-Practice Checklist + Active Recall Self-Test.
  - **Conceptual / Lecture / Strategy talk**: Enable Mental Model + Active Recall Self-Test (add Quick-Reference / Troubleshooting only when concrete frameworks or pitfalls appear).
- **Time range and chunk mode**: For videos over 25 minutes, process in 20-minute chunks (`first` vs `continuation`). In `continuation` mode, skip the YAML frontmatter, mental model, and prerequisites callout, and continue seamlessly from the next timestamped heading.
- **Asset path**: Store all screenshots inside an `assets/` folder relative to the note (`./assets`), using unique filenames such as `<video-slug>_MMmSSs.jpg` to prevent overwrites across notes.

### 2. Reconstruct High-Fidelity Content (With Upfront Mental Model)

- **30-Second Mental Model (first chunk only)**: Right before the chronological sections (and before or alongside Prerequisites), insert a concise 3–5 line `> [!abstract] 核心心智模型` callout that answers two questions only:
  1. What real-world pain point does this lesson solve?
  2. What is the underlying mental model or core mechanism?
- **High-Fidelity Prose**: Preserve the instructor's full reasoning, examples, cause-and-effect explanations, edge cases, and practical tips.
- Smooth spoken fragments and filler words into clean written prose without condensing 10 sentences into 1 bullet.
- Organize sections chronologically following the video structure, appending `[MM:SS]` timestamps to section headings (for example, `## 2. Core Configuration [08:15]`).

### 3. Resolve Visual References and Correct Slips

- Whenever the transcript uses vague visual pointers ("click here", "select that", "look at the screen"), inspect the video frame at the SRT timestamp and replace the vague phrase with exact UI paths, original menu/button labels, parameter values, or verbatim code/commands.
- If the speaker's spoken words contradict what they actually click or type on screen, trust the on-screen action and add a brief inline note: `[注: 口误纠偏, 原话为..., 画面实际为...]`.
- Mark genuinely unreadable or occluded screen details as `[画面未清晰展示]` instead of guessing.

### 4. Capture, Verify, and Optimize Screenshots (With Fallback)

- Reconstruct logical flows, architectures, or parameter comparisons as Mermaid diagrams or Markdown tables whenever text/diagrams convey them cleanly.
- Reserve screenshots strictly for complex spatial layouts, node graphs, terminal/UI state proofs, or visual comparisons that text cannot replace.
- When shell/tool execution is available, create the `assets/` directory if needed and extract the frame using fast seeking (`-ss` before `-i`) plus a resolution cap to keep 4K recordings lightweight:

```bash
ffmpeg -ss HH:MM:SS -i "<video_path>" -frames:v 1 -vf "scale='min(1280,iw)':-2" -q:v 2 "<assets_dir>/<filename>.jpg"
```

- **Mandatory Visual Verification & Offset Retry**: Spoken narration frequently leads or lags screen transitions by 1–3 seconds. After extracting a frame, inspect the resulting image whenever image viewing is available:
  - Confirm the target UI/output has actually appeared (not mid-typing, not a black/transition frame, and not heavily obscured by popups, cursor, or burned-in subtitles).
  - If the frame is off, re-extract at `±2s` to `±5s` offsets (or sample 3 candidate frames around the timestamp and keep the cleanest one) and update the filename/caption timestamp to match the verified frame.
- Embed the saved image directly in the note using the relative `assets/` path: `![<description> [MM:SS]](assets/<filename>.jpg)`.
- If the environment lacks local file/shell access or extraction fails, fall back to a manual screenshot placeholder: `> [!tip] 建议手动补图 [MM:SS]: <description>`.

### 5. Add Attributed AI Margin Annotations (Anchored on Engineering Gaps)

Keep the instructor's original content intact, and insert standalone AI margin annotations directly beneath relevant paragraphs to challenge assumptions, highlight overlooked limitations/trade-offs, or offer cross-domain insights:

- **Prioritize high-ROI engineering gap angles** whenever applicable:
  - **Version evolution & modern alternatives**: Flag older or overloaded workflows taught in the video and note cleaner modern equivalents (e.g., `git switch` / `git restore` alongside `git checkout`).
  - **Tutorial simplification vs. real-world production**: Point out shortcuts taken for demo clarity that behave differently or carry risk in real projects (e.g., secrets, `.gitignore` timing, destructive resets, concurrency).
- Use a dedicated Obsidian callout and explicitly name the AI model writing the annotation in the title, for example: `> [!question] AI 旁批（Gemini 4 Neon）`.
- Keep annotations strictly separated from the instructor's prose so the reader always knows what came from the video vs. the AI.
- Exercise restraint: limit to **2 to 5 high-value annotations** per note; never force nitpicks on every paragraph.

### 6. Close the Learning Loop (On-Demand High-ROI Appendix)

At the end of the note (final chunk), append concise, high-signal review modules tailored to the video type so the learner moves from "understood while reading" to long-term retention and muscle memory:

- **Quick-Reference Cheatsheet (With Concrete Examples & Curated Extensions)** *(hands-on tutorials)*: Build a `## 速查清单` section that serves as a standalone desk reference rather than a dry syntax list, strictly split into two clearly labeled subsections so the reader always distinguishes video content from AI additions:
  1. **课内核心命令 / 配置** (`命令 / 状态 | 实战示例 | 作用与使用场景`): Consolidate all commands/keys covered in the video, pairing every entry with a concrete, realistic example (not just abstract placeholders like `<arg>`).
  2. **课外高频拓展（AI 补充）** (`场景 | 命令与实战示例 | 作用与注意事项`): Add **6–10 genuinely high-frequency, practical commands/patterns** the video did not cover (e.g., inspecting diffs, safe undo, stashing, modern equivalents), each with a copyable example and plain-language risk/usage note. Exercise strict restraint—never dump obscure flags or turn the note into an exhaustive reference manual.
- **Troubleshooting & Pitfall Map** *(when errors, warnings, or misconceptions occur)*: A 3-column table (`常见现象 | 背后原因 | 处理动作`) extracting real errors shown on screen, instructor warnings, and classic beginner traps.
- **5-Minute Micro-Practice Loop** *(hands-on tutorials)*: 1–3 ultra-focused Obsidian checkbox tasks (`- [ ]`) specifying **what to do + what observable outcome proves success**, turning passive reading into immediate hands-on verification.
- **Collapsible Active-Recall Self-Test** *(all video types)*: 3–4 essential questions testing **causality, distinctions, and boundaries** (never rote syntax trivia). Hide each reference answer inside a collapsed `> [!success]- 点击核对思路` callout so the learner can test themselves first during future reviews and jump back to the relevant `[MM:SS]` section if stuck.

### 7. Format for Obsidian and Package Deliverable

- **YAML Frontmatter** (first chunk only): Include `source`, `tags: [视频笔记]`, and `created: YYYY-MM-DD` (omit `status`).
- **Prerequisites Callout** (first chunk only, when applicable): Summarize required software versions, plugins, or sample files in a `> [!info] 前置环境与依赖` callout at the top.
- **Italicized Bidirectional Links Without Jargon Rabbit Holes**: Add Obsidian `[[double-links]]` on the **first appearance** of standalone tools, protocols, methodologies, or core concepts (never inside inline code backticks). Whenever a technical term is not self-explanatory in context, immediately follow it with a concise italicized plain-language explanation inside parentheses (`[[概念]]（*15-20字以内大白话解释*）`) so readers who already know the term can visually skip it effortlessly. Do not link ordinary words, single menu buttons, or folder paths.
- **Collapsible Callouts**: Wrap long code blocks (over 15 lines), full config files, raw error logs, or extended background tangents in `> [!note]- 点击展开: <title>` callouts to keep the main flow scannable.
- **ZIP Archive Delivery**: Always package the final `.md` note together with the `assets/` folder (containing all captured screenshots) into a single `.zip` archive (`<note-name>.zip`) with the relative structure:

```text
<note-name>.zip
├── <note-name>.md
└── assets/
    └── <video-slug>_MMmSSs.jpg
```

## Gotchas

- Never place `[[double-links]]` inside backticks (``[[systemd]]``), as Obsidian renders them as literal code instead of clickable links.
- Always place `-ss HH:MM:SS` before `-i` in `ffmpeg` so frame extraction seeks instantly rather than decoding the entire video, and always visually verify the extracted frame against the described UI state before finalizing.
- Keep the learning-loop appendix lean and matched to the video type—never pad empty tables or ask trivial fill-in-the-blank recall questions.
- For long videos, remind the user or process in 20-minute segments so later sections do not lose detail due to output length limits.
