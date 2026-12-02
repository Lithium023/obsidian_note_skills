---
name: video-to-obsidian-notes
description: Convert tutorial videos and SRT transcripts into high-fidelity Obsidian Markdown notes packaged as a ZIP archive (Markdown + assets/ screenshots), featuring visual disambiguation via ffmpeg, attributed AI margin annotations, collapsible callouts, and italicized inline-explained bidirectional links. Use when the user asks to turn a video, screen recording, or video plus SRT/transcript into an Obsidian note or detailed Markdown study note.
---

# video-to-obsidian-notes

Convert a tutorial or screen-demo video paired with its SRT transcript into a complete, high-fidelity Obsidian Markdown note packaged with its `assets/` screenshots in a `.zip` archive, resolving vague visual references while adding attributed AI margin annotations to spark critical thinking.

## When to Use

- The user provides a video file (or video path) and an SRT transcript to turn into an Obsidian Markdown note.
- The user wants high-fidelity note reconstruction from a software demo, coding tutorial, or lecture without aggressive summarization.
- The user asks to resolve spoken deictic references ("click here", "change this") using the video frames.

## Steps

### 1. Gather Inputs and Scope

Confirm or infer from the user's request:

- **Video source**: Local video file path (for `ffmpeg` frame extraction) or uploaded video.
- **SRT transcript**: Timestamped subtitle text. Prefer SRT over plain TXT so visual checks align accurately with timestamps.
- **Time range and chunk mode**: For videos over 25 minutes, process in 20-minute chunks (`first` vs `continuation`). In `continuation` mode, skip the YAML frontmatter and prerequisites callout, and continue seamlessly from the next timestamped heading.
- **Asset path**: Store all screenshots inside an `assets/` folder relative to the note (`./assets`), using unique filenames such as `<video-slug>_MMmSSs.jpg` to prevent overwrites across notes.

### 2. Reconstruct High-Fidelity Content

- Preserve the instructor's full reasoning, examples, cause-and-effect explanations, edge cases, and practical tips.
- Smooth spoken fragments and filler words into clean written prose without condensing 10 sentences into 1 bullet.
- Organize sections chronologically following the video structure, appending `[MM:SS]` timestamps to section headings (for example, `## 2. Core Configuration [08:15]`).

### 3. Resolve Visual References and Correct Slips

- Whenever the transcript uses vague visual pointers ("click here", "select that", "look at the screen"), inspect the video frame at the SRT timestamp and replace the vague phrase with exact UI paths, original menu/button labels, parameter values, or verbatim code/commands.
- If the speaker's spoken words contradict what they actually click or type on screen, trust the on-screen action and add a brief inline note: `[注: 口误纠偏, 原话为..., 画面实际为...]`.
- Mark genuinely unreadable or occluded screen details as `[画面未清晰展示]` instead of guessing.

### 4. Capture Screenshots Automatically (With Fallback)

- Reconstruct logical flows, architectures, or parameter comparisons as Mermaid diagrams or Markdown tables whenever text/diagrams convey them cleanly.
- Reserve screenshots strictly for complex spatial layouts, node graphs, or visual comparisons that text cannot replace.
- When shell/tool execution is available, create the `assets/` directory if needed and extract the frame using fast seeking (`-ss` before `-i`):

```bash
ffmpeg -ss HH:MM:SS -i "<video_path>" -frames:v 1 -q:v 2 "<assets_dir>/<filename>.jpg"
```

- Embed the saved image directly in the note using the relative `assets/` path: `![<description> [MM:SS]](assets/<filename>.jpg)`.
- If the environment lacks local file/shell access or extraction fails, fall back to a manual screenshot placeholder: `> [!tip] 建议手动补图 [MM:SS]: <description>`.

### 5. Add Attributed AI Margin Annotations

Keep the instructor's original content intact, and insert standalone AI margin annotations directly beneath relevant paragraphs to challenge assumptions, correct outdated methods, highlight overlooked limitations/trade-offs, or offer cross-domain insights:

- Use a dedicated Obsidian callout and explicitly name the AI model writing the annotation in the title, for example: `> [!question] AI 旁批（Gemini 4 Hydrogen）`.
- Keep annotations strictly separated from the instructor's prose so the reader always knows what came from the video vs. the AI.
- Exercise restraint: limit to **2 to 5 high-value annotations** per note; never force nitpicks on every paragraph.

### 6. Format for Obsidian and Package Deliverable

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

- Never place `[[double-links]]` inside backticks (`` `[[systemd]]` ``), as Obsidian renders them as literal code instead of clickable links.
- Always place `-ss HH:MM:SS` before `-i` in `ffmpeg` so frame extraction seeks instantly rather than decoding the entire video.
- For long videos, remind the user or process in 20-minute segments so later sections do not lose detail due to output length limits.
