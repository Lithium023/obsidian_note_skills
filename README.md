# Obsidian Knowledge Workflow Skills

一套专为 **Obsidian 深度学习与知识沉淀**打造的开源 [Agent Skills](https://agentskills.io) 合集，覆盖**视频课程转化**、**网页文章归档与精译**、**零术语套娃概念词典**三大核心场景。

仓库地址：[https://github.com/Lithium023/obsidian_note_skills](https://github.com/Lithium023/obsidian_note_skills)

---

## 它解决了什么问题

### 1. 破除“纯语音转录变成一堆废话”的实操视频困境
很多人在做视频笔记时打通了“语音转文字（ASR）”路径，却依然卡在最后一步：**实操类、软件教学类视频强依赖屏幕画面**。讲师在视频里经常说“点这里”“选那个”“把这个参数调大”“看右下角”——这些内容一旦脱离画面变成纯文字，就成了毫无信息量的“指代黑洞”，过两周再看笔记根本不知道怎么操作。

**`video-to-obsidian-notes` 的解法**：
- **时间戳锚定 + 视觉消歧**：借助 SRT 字幕的时间戳对齐对应时刻的视频画面，把模糊的“点这里”还原成精确的界面路径、原版菜单/按钮名称、参数数值与终端命令。
- **口误纠偏**：当讲师嘴瓢说错位置或参数名时，自动以屏幕实际操作为准并标出纠偏说明，避免按文字复现时踩坑。
- **按需截图打包**：只对文字和 Mermaid 图表确实说不清的复杂界面用 `ffmpeg` 自动抽帧保存至 `assets/`，并与笔记一同打包成 `.zip`，真正做到**不回看原视频也能直接照做**。

### 2. 笔记与词典协同：织成“学到哪做到哪”的知识网络
在 AI 时代，各领域交叉极多，新手看课或读长文时最容易被满篇黑话劝退，或者陷入“查一个术语又冒出三个新术语”的套娃陷阱。这套合集通过**输入流（视频/文章） + 概念库（词典）**的配合，形成一个轻量、自然生长的知识网络：

- **输入时“埋下传送门”**：视频和文章笔记在遇到核心概念时，会自动打上 `[[双链]]` 并紧跟一句 15–20 字以内的**斜体大白话解释**（如 `[[systemd]]（*保证程序崩溃自动重启的后台管家*）`）。懂行的人一眼跳过，新手不用跳出当前页面也能顺畅读懂。
- **卡壳时“点亮词典卡片”**：当你对某个灰色虚链概念想深入搞懂、或发现它在多门课里反复出现时，用 `obsidian-concept-glossary` 一键生成词典卡片——用生活类比讲透底层逻辑，并直接附带**指挥 AI 干活的提示词关键词**与**经联网核验的百科/B站/YouTube/深度文章链接**。
- **正向复利**：你不需要一开始就为了建库而狂建上百个空词条，只需“学到哪、做到哪”，每次笔记和词典都会通过 Obsidian 的反向链接自动编织在一起。

### 3. 更多实用设计：对抗“收藏吃灰”与“AI 认知外包”
- **100% 防断链留底**：文章笔记会在开篇通过默认折叠 Callout 保存完整的原文与逐段中文精译，彻底解决原网页 404 或图床失效的问题。
- **署名 AI 旁批（纠偏与启发）**：作者和讲师都难免有主观局限或技术过时的时候。笔记中会克制地插入 `> [!question] AI 旁批（模型名称）`，帮你指出隐藏前提、过时做法或跨界联系。
- **留白区把思考权还给人**：拒绝让 AI 代写“我的启发”。文章笔记末尾只给 2 个针对性的“思考引子”，把 `## 我的启发` 彻底留空给你自己填，防止陷入“看了一堆 AI 总结就以为自己学会了”的虚假掌控感。

---

## 技能总览

| 技能名称 | 适用输入 | 交付产物 | 核心特性 |
| :--- | :--- | :--- | :--- |
| **`video-to-obsidian-notes`** | 教学视频 / 录屏 + SRT 字幕 | `.zip`（`.md` 笔记 + `assets/` 截图） | `ffmpeg` 自动按需抽帧、消除“点这里”指代模糊、口误纠偏、署名 AI 旁批、长视频分段续写 |
| **`article-to-obsidian-notes`** | 网页链接 / X 长文 / Web Clipper 剪藏 | `.zip`（`.md` 笔记 + 可选 `assets/` 图表） | 100% 原文折叠留底、非中文全篇精译、作者立场提示、署名 AI 旁批、思考引子 + 空白启发区 |
| **`obsidian-concept-glossary`** | 任意陌生术语 / 技术概念 | Obsidian `.md` 词典卡片 | 大白话类比破除黑话迷障、折叠底层原理、对比表、AI 指挥关键词、联网核验外源链接 |

---

## 仓库目录结构

```text
.
├── README.md
└── skills/
    ├── video-to-obsidian-notes/
    │   └── SKILL.md
    ├── article-to-obsidian-notes/
    │   └── SKILL.md
    └── obsidian-concept-glossary/
        └── SKILL.md
```

---

## 统一排版与规范

三个技能共用一套一致的 Obsidian 视觉与结构标准：

1. **斜体防套娃双链**：首次出现的独立专有名词自动添加 `[[双链]]`，括号内紧跟简短斜体大白话解释，兼顾新手无障碍阅读与老手快速扫读。
2. **署名 AI 旁批**：使用 `> [!question] AI 旁批（模型名称）` 与原文严格隔离，每篇克制控制在 2–5 处高价值思考，不打断主线阅读。
3. **折叠留底与代码块收纳**：原文、完整精译、底层机制拆解以及超过 15 行的长代码统一放进默认折叠 Callout（`> [!note]-`），兼顾信息完整与页面清爽。
4. **轻量元数据**：YAML Frontmatter 仅保留 `type`、`domain`、`source`、`author`、`tags`、`created` 等核心字段，不引入冗余状态。

---

## 安装与使用

### 方式一：让 AI 协助一键安装（最省事，推荐）

如果你正在使用 **反重力（Antigravity）**、**Claude Code** 或 **Cursor** 等具备文件与终端操作能力的 AI 工具，**不需要手动下载解压**，直接把下面这段指令发给 AI 即可：

> “请帮我从 GitHub 仓库 `https://github.com/Lithium023/obsidian_note_skills` 获取 `skills/` 目录下的三个技能（`video-to-obsidian-notes`、`article-to-obsidian-notes`、`obsidian-concept-glossary`），安装到我当前工作区的 `.agent/skills/` 目录（或全局技能目录 `~/.gemini/antigravity/skills/`）中，并检查每个文件夹内的 `SKILL.md` 是否就绪。”

*(注：如果你使用的是 Claude Code，只需把目标路径改为 `.claude/skills/` 或 `~/.claude/skills/`。)*

### 方式二：手动克隆或下载安装

1. 克隆仓库到本地：
   ```bash
   git clone https://github.com/Lithium023/obsidian_note_skills.git
   ```
2. 将 `skills/` 下的三个技能文件夹复制到对应目录：
   - **反重力（Antigravity）当前工作区**：`<你的Obsidian仓库>/.agent/skills/<skill-name>/SKILL.md`
   - **反重力（Antigravity）全局生效**：`~/.gemini/antigravity/skills/<skill-name>/SKILL.md`
   - **其他兼容工具（如 Claude Code / Cursor）**：放入对应工具规定的 `skills/` 目录即可。

### 方式三：在 Google AI Studio（网页端）中使用

打开对应技能的 `SKILL.md`，将其正文内容直接粘贴到 Google AI Studio 的 **System Instructions（系统指令）** 中即可生效。

> **网页端大视频小贴士**：Google AI Studio 若受限于单文件上传体积（如 30MB），可先用 `ffmpeg` 将视频去音轨并降帧至 `1fps / 720p` 再分段上传；由于网页端无法运行本地终端，截图步骤会自动降级为带 `[MM:SS]` 时间戳的补图提示。

---

## 触发示例

- **视频转笔记**：
  > “用 `video-to-obsidian-notes` 处理 `./videos/lesson01.mp4` 和这份 SRT 字幕，输出高保真 Obsidian 笔记打包给我。”
- **文章转笔记**：
  > “用 `article-to-obsidian-notes` 整理我上传的这篇 Web Clipper 剪藏文件。”
- **新建概念词典**：
  > “用 `obsidian-concept-glossary` 帮我制作 `MCP Server` 的概念词典卡片。”

## License

MIT
