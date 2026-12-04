# Obsidian Knowledge Workflow Skills

一套专为 **Obsidian 跨学科深度学习与知识沉淀**打造的开源 [Agent Skills](https://agentskills.io) 合集，覆盖**视频课程高保真转化**、**网页文章归档精译**、**跨学科零黑话概念词典**，以及**本地知识库重名词安全重构**四大核心场景，形成从“输入消化”到“长期维护”的完整闭环。

仓库地址：[https://github.com/Lithium023/obsidian_note_skills](https://github.com/Lithium023/obsidian_note_skills)

---

## 它们有什么用？解决哪 4 个核心痛点

### 1. 破除实操视频“纯转录变废话 + 看完就忘”的困境（`video-to-obsidian-notes`）
纯语音转文字（ASR）在软件教学、编程实操类视频面前几乎失效——讲师常说的“点这里”“选那个”“调大参数”脱离画面后就是信息黑洞；即便记下来，也很容易停留在“看懂了但没学会”。

- **前置 30 秒心智模型**：开篇先用 3–5 行讲清“解决什么痛点 + 底层机制是什么”，建立全局视角再进细节。
- **视觉消歧与口误纠偏**：用 SRT 时间戳对齐视频画面，把“点这里”还原为精确菜单路径、参数与命令；若讲师嘴瓢，以实际画面为准并标注纠偏。
- **带复核的按需抽帧**：仅对文字与 Mermaid 图讲不清的界面用 `ffmpeg` 抽帧并自动控尺寸（宽 ≤ 1280px），抽帧后进行画面核验，若遇画面延迟自动在 `±2s~5s` 偏移重截，打包为 `.zip`（`.md` + `assets/`）。
- **按视频类型触发的“学-练-测”闭环**：实操课自动附带**速查清单**（严格区分“课内核心命令”与“AI 补充的课外高频拓展”）、**避坑排错表**、**5 分钟微实践清单**以及默认折叠答案的**主动回忆自测题**。

### 2. 对抗文章收藏“吃灰、断链、AI 认知外包”（`article-to-obsidian-notes`）
网页剪藏常见三大问题：原链接过半年 404、长英文只看 AI 摘要漏掉关键细节、看完一堆总结误以为自己已经掌握。

- **100% 防断链留底**：在笔记顶部用默认折叠 Callout 完整保存逐字原文与通顺的逐段中文精译，并按需把高信息量图表本地化至 `assets/` 一并打包为 `.zip`。
- **分类型提炼 + 立场提示**：教程类高保真保留步骤与参数，观点类提炼逻辑链与对比表，并提示作者潜在的推广意图或幸存者偏差。
- **署名 AI 旁批 + 空白思考区**：克制插入 2–5 处 `> [!question] AI 旁批（模型名称）` 补充盲区或跨界联系；文末只给 2 个**思考引子**，把 `## 我的启发` 彻底留空给你自己填。

### 3. 零黑话打通跨学科术语壁垒（`obsidian-concept-glossary`）
跨领域学习（编程、AI、设计、剪辑、经济、音乐等）最怕查一个词冒出三个新黑话，或者只听懂了生活比喻却不知道怎么在实际工作里落地。

- **先懂直觉，再看机制**：主页面只留一句话人话类比、适用边界与新手避坑点；底层原理收进默认折叠块，并用 **6–10 行 Mermaid 极简图 + 最小真实样本**把比喻直接桥接到现实世界。
- **跨学科深度适配**：编程/AI 聚焦工程权衡与排错；设计/剪辑自动切换为**审美与技术红线**；经济/音乐聚焦现实案例、因果约束或感官辨识特征。
- **直接连到“指挥 AI 干活”**：附带行业关键词清单、开箱即用的 AI 提示词模板，以及经联网核验的百科、官方文档、YouTube、B站与深度文章链接（严禁编造死链）。

### 4. 零心智负担解决多学科“重名双链撞车”（`obsidian-homonym-refactor`）
跨学科知识库写久了必然遇到同词异义（如剪辑里的 `渲染` vs 编程里的 `渲染`、音频里的 `压缩` vs 视频编码里的 `压缩`）。如果库里有两个同名文件或跨领域误连，裸双链 `[[渲染]]` 会静默跳错。

- **先写后治，平时零负担**：日常在网页端或本地写笔记全用最干净的裸词（`[[渲染]]`），完全不用提前猜测哪个词未来会撞车。
- **3 档可选扫描模式**：
  - **模式 1：专项点名治理** — 读笔记发现某个词串味时，外科手术式只查这一个词并拆分修复。
  - **模式 2：轻量日常清洗（默认）** — 扫描全库重名文件，以及从网页端新粘进来、指向已有消歧入口的漏网裸双链。
  - **模式 3：深度语义体检** — 结合文章 `domain` 与单句语境，主动揪出隐藏的跨领域同词异义错链（支持限定目录扫描并过滤合法跨界引用）。
- **四阶段强引导安全闸门**：按步骤引导**确认扫描范围与消歧目录 → 完全退出 Obsidian → 本地备份或推送 GitHub → 输出只读修改清单供人工审阅 → 批准后批量重构并复核**。
- **集中管理消歧入口 + 保留灰色虚链**：首次使用主动询问消歧入口存放目录（默认根目录 `消歧入口词条/`，不存在自动创建，支持自定义）；拆出的尚未撰写的新领域分支统一保留为**灰色虚链**（不生成空白占位 `.md` 文件），等你日后用词典 Skill 补全内容后自动瞬间点亮。

---

## 技能总览与适用环境

| 技能名称 | 适用输入 | 交付产物 | 推荐运行环境 | 核心定位 |
| :--- | :--- | :--- | :--- | :--- |
| **`video-to-obsidian-notes`** | 教学视频 / 录屏 + SRT 字幕 | `.zip`（`.md` + `assets/` 截图） | **本地 Agent 最佳**（网页端可用，截图降级为时间戳提示） | 视频输入转化 & 学练测闭环 |
| **`article-to-obsidian-notes`** | 网页链接 / X 长文 / Web Clipper `.md` | `.zip`（`.md` + 可选 `assets/` 图表） | **网页端 AI / 本地 Agent 均可** | 文章永久留底、精译与批判吸收 |
| **`obsidian-concept-glossary`** | 任意跨学科陌生术语 / 概念 | Obsidian `.md` 词典卡片 | **网页端 AI / 本地 Agent 均可** | 零黑话概念卡 & AI 指挥弹药库 |
| **`obsidian-homonym-refactor`** | 本地 Obsidian 仓库路径 | 全库安全重构 + 消歧导航页 + 审计报告 | **仅限本地 Agent**（需读写本地文件与 Git） | 重名撞车专项治理、定期清洗与语义体检 |

---

## 标准目录结构（重要）

本仓库严格遵循开源 [Agent Skills](https://agentskills.io) 目录规范：**每个技能必须是一个独立文件夹（全小写 + 连字符命名），且内部主文件必须严格命名为 `SKILL.md`**，本地 AI Agent 才能自动扫描并加载。

```text
obsidian_note_skills/
├── README.md
└── skills/
    ├── article-to-obsidian-notes/
    │   └── SKILL.md
    ├── obsidian-concept-glossary/
    │   └── SKILL.md
    ├── obsidian-homonym-refactor/
    │   └── SKILL.md
    └── video-to-obsidian-notes/
        └── SKILL.md
```

> **常见安装避坑**：安装到本地 Agent 时，务必**整文件夹复制**（例如复制整个 `obsidian-concept-glossary/` 目录进去），**不要**把里面的 `SKILL.md` 单独抽出来散落着放，也不要把文件夹名改成下划线或带后缀的名称，否则本地工具无法识别触发。

---

## 安装与使用方法

### 一、本地 AI Agent 安装（支持自动触发 + 文件/终端操作）

适用于 **反重力（Antigravity）**、**Claude Code**、**Cursor**、**Codex** 等本地 Agent 工具。全部 4 个技能均可在此环境使用，尤其是依赖本地文件读写与 `ffmpeg` / `git` 的 `video-to-obsidian-notes` 和 `obsidian-homonym-refactor`。

#### 方式 1：让本地 Agent 一键安装（最省事，推荐）
直接把下面这段话发给你的本地 AI Agent：

> “请帮我从 GitHub 仓库 `https://github.com/Lithium023/obsidian_note_skills` 获取 `skills/` 目录下的四个技能文件夹（`video-to-obsidian-notes`、`article-to-obsidian-notes`、`obsidian-concept-glossary`、`obsidian-homonym-refactor`），完整复制到我当前工作区的 `.agent/skills/` 目录（或全局目录 `~/.gemini/antigravity/skills/`）中，并核对每个子文件夹内都存在大写的 `SKILL.md`。”

#### 方式 2：手动克隆或解压安装
1. 克隆仓库（或直接下载解压 `.zip` 包）：
   ```bash
   git clone https://github.com/Lithium023/obsidian_note_skills.git
   ```
2. 将 `skills/` 下的 **4 个技能子文件夹**完整复制到对应工具的技能目录：

| 工具 | 仅当前仓库生效（工作区级） | 所有项目生效（全局级） |
| :--- | :--- | :--- |
| **反重力（Antigravity）** | `<你的仓库>/.agent/skills/<skill-name>/SKILL.md` | `~/.gemini/antigravity/skills/<skill-name>/SKILL.md` |
| **Claude Code** | `<你的仓库>/.claude/skills/<skill-name>/SKILL.md` | `~/.claude/skills/<skill-name>/SKILL.md` |
| **Cursor / 其他兼容 Agent** | 放入对应工具文档指定的 `skills/<skill-name>/SKILL.md` 目录 | 同左 |

3. **验证是否生效**：重启或新开一个 Agent 对话，输入“列出你当前已加载的技能”，看到 4 个技能名称即表示安装成功。

---

### 二、网页端 AI 使用（适合日常零负担写笔记 / 查词典）

适用于 **Gemini（含 Gem）**、**Google AI Studio**、**ChatGPT（含 Projects / GPTs）**、**Claude（含 Projects）** 等网页端环境。

- **适用范围**：支持 `obsidian-concept-glossary`、`article-to-obsidian-notes`、`video-to-obsidian-notes`（共 3 个）。
- **注意边界**：`obsidian-homonym-refactor` **不可在网页端使用**，必须交给能操作本地硬盘与 Git 的本地 Agent。

#### 网页端 2 种加载方式
1. **长期复用（推荐）**：打开对应技能文件夹里的 `SKILL.md`，全选复制其正文，粘贴到 **Gem 指令 / Google AI Studio 的 System Instructions / ChatGPT 或 Claude 的 Project Instructions** 中保存。以后每次进该窗口直接丢素材即可，无需重复传文件。
2. **临时单次调用**：直接在对话中上传对应的 `SKILL.md` 文件，并说明“严格按照我上传的这个 skill 执行，帮我处理……”即可。

> **网页端处理大视频小贴士**：若受限于网页端单文件上传体积（如 20MB–30MB），可先在本地用 `ffmpeg` 去音轨并降至 `1fps / 720p` 分段上传；由于网页端无法调用本地终端截帧，`video-to-obsidian-notes` 会自动降级输出带 `[MM:SS]` 时间戳的手动补图提示。

---

### 三、推荐日常工作流：网页端畅快写 + 本地端定期洗

这套合集专为“**平时用网页端 AI 高效产笔记，偶尔用本地 Agent 整理仓库**”设计，两者零耦合、零心智负担：

```mermaid
flowchart LR
    A[看课 / 读长文] -->|video / article skill| B[生成高保真笔记并埋入裸双链]
    B -->|遇到卡壳或高频概念| C[用 glossary skill 点亮词典卡片]
    C -->|平时全用干净裸名| D[保存至本地 Obsidian 仓库]
    D -->|发现串味或定期大扫除| E[本地 Agent 运行 homonym-refactor 安全清洗]
```

1. **输入沉淀**：看实操课用 `video-to-obsidian-notes`，读深度长文用 `article-to-obsidian-notes`，正文自动埋下带斜体大白话解释的 `[[双链]]`。
2. **按需点亮词典**：无需提前造几百个空词条；学到哪个概念卡壳，直接用 `obsidian-concept-glossary` 生成词典卡存入仓库。平时**所有笔记统一写干净裸词**（如 `[[渲染]]`），不必提前操心重名。
3. **按需专项治乱 / 定期清洗**：
   - 读笔记时眼尖发现某个词连错了领域 → 喊本地 Agent 跑 `obsidian-homonym-refactor` **模式 1（专项点名治理）**，只精准拆这一个词。
   - 每隔几周从网页端攒了一批新笔记 → 跑 **模式 2（轻量日常清洗）**，把指向 `消歧入口词条/` 的漏网裸双链一键洗净。
   - 刚跨界学完一门新学科 → 跑 **模式 3（深度语义体检）**，主动揪出隐藏的跨领域错链。

---

### 四、4 个技能的直接触发示例（复制即用）

#### 1. 视频转笔记（`video-to-obsidian-notes`）
- **准备材料**：本地视频文件路径（或上传的视频）+ 对应的 `.srt` 字幕文件。
- **触发指令**：
  > “用 `video-to-obsidian-notes` 处理 `./videos/lesson01.mp4` 和这份 SRT 字幕，按实操课标准生成高保真 Obsidian 笔记并打包为 zip。”
- **超长视频（>25 分钟）分段续写**：
  > “先按 `first` 模式处理 `00:00 - 20:00`；完成后我再让你按 `continuation` 模式接着写 `20:00 - 40:00`。”

#### 2. 文章转笔记（`article-to-obsidian-notes`）
- **准备材料**：文章网址、粘贴的全文，或 Obsidian Web Clipper 剪藏出来的 `.md` 文件。
- **触发指令**：
  > “用 `article-to-obsidian-notes` 整理我上传的这篇 Web Clipper 剪藏文件，完整留底原文和中文精译，并打包为 zip。”

#### 3. 新建概念词典（`obsidian-concept-glossary`）
- **准备材料**：任意想搞懂的术语（跨界多义词可顺手说明领域）。
- **触发指令**：
  > “用 `obsidian-concept-glossary` 帮我制作 `API` 的概念词典卡片。”
  > “用 `obsidian-concept-glossary` 帮我解释视频剪辑领域的 `渲染`。”

#### 4. 重名词全库审计与安全重构（`obsidian-homonym-refactor`，本地 Agent 专用）
- **使用前无需手动关软件或建空文件**：直接触发后，Agent 会按 Stage 0 强引导你确认范围、选消歧目录（默认 `<仓库根目录>/消歧入口词条/`）、彻底退出 Obsidian、做本地备份或推 GitHub，先出只读修改清单让你审阅确认后再动文件。
- **触发指令（模式 1：专项点名）**：
  > “用 `obsidian-homonym-refactor` 专项审查我仓库 `/path/to/vault` 里的 `渲染` 这个词，按上下文拆分领域并建好消歧入口。”
- **触发指令（模式 2 / 模式 3：全库清洗或深度体检）**：
  > “用 `obsidian-homonym-refactor` 检查我的 Obsidian 仓库 `/path/to/vault`，先引导我选择扫描模式并做好安全检查，再输出只读修改清单。”

---

## 统一排版与规范

整套合集共用一致的 Obsidian 视觉与链接约定，确保不同技能产出的笔记无缝融合：

1. **规范裸双链 + 斜体行内解释**：独立核心概念仅在首次出现时加 `[[双链]]`（不套反引号、不带冗余后缀如 `[[REST]]` 而非 `[[RESTful 风格]]`），非自解释术语紧跟 15–20 字斜体大白话说明，兼顾新手无障碍阅读与老手扫读。
2. **阅读无感的消歧路由**：重构后的跨界重名词在正文写成 `[[概念（领域）|概念]]`（Markdown 表格内自动转义为 `[[概念（领域）\|概念]]`），阅读模式只显示干净原词，底层 100% 精准跳转；未撰写的分支保留为灰色虚链，不产生空白占位文件。
3. **干净的反引号原则**：反引号仅用于真实代码片段、配置键、命令行、HTTP 状态码、参数值或快捷键，不拿反引号包裹概念词。
4. **署名 AI 旁批**：严格用 `> [!question] AI 旁批（模型名称）` 将 AI 观点与原作者内容隔离，每篇克制在 2–5 处。
5. **折叠收纳**：原文全篇、完整精译、底层逻辑拆解、超 15 行长代码及自测参考答案均放入默认折叠 Callout（`> [!note]-` / `> [!success]-`），保持页面清爽。

## License

MIT
