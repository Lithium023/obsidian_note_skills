const assert = require("node:assert/strict"),
  test = require("node:test"),
  fs = require("fs"),
  { JSDOM } = require("jsdom");
const code = require("esbuild").buildSync({
  entryPoints: ["core.ts"],
  bundle: true,
  platform: "node",
  write: false,
}).outputFiles[0].text;
const core = {};
new Function("module", code)(core);
const { hits, link, candidates, body, checkName, folderName } = core.exports;
const w = new JSDOM("<body></body>").window;
global.document = w.document;
const h = w.HTMLElement.prototype;
h.createEl = function (tag, { text, cls, type, placeholder } = {}) {
  let x = document.createElement(tag);
  x.textContent = text || "";
  if (cls) x.className = cls;
  if (type) x.type = type;
  if (placeholder) x.placeholder = placeholder;
  this.append(x);
  return x;
};
h.empty = function () {
  this.textContent = "";
};
h.addClass = function (c) {
  this.classList.add(c);
};
h.createDiv = function (p) {
  return this.createEl("div", p);
};
let clip = "",
  alerts = [];
Object.defineProperty(global, "navigator", {
  value: {
    clipboard: {
      async writeText(v) {
        clip = v;
      },
      async readText() {
        return clip;
      },
    },
  },
});
class Modal {
  constructor(app) {
    this.app = app;
    this.contentEl = document.createElement("div");
  }
  open() {
    document.body.append(this.contentEl);
    this.onOpen?.();
  }
  close() {
    this.onClose?.();
    this.contentEl.remove();
  }
  setTitle(x) {
    this.title = x;
  }
}
class Plugin {
  constructor(a) {
    this.app = a;
  }
  loadData() {}
  addCommand() {}
  addRibbonIcon() {}
  addSettingTab() {}
  registerEvent() {}
  registerDomEvent(el, n, cb) {
    this.click = cb;
  }
}
class MarkdownView {}
const api = {
  parseYaml(raw) {
    if (!raw.includes("domain: 动画")) throw Error("bad yaml");
    return {
      type: "概念词典",
      domain: "动画",
      aliases: ["Easing", "缓动效果"],
      created: new Date("2026-12-21"),
      cssclasses: ["ignored"],
    };
  },
  setIcon(el, id) {
    el.dataset.icon = id;
  },
  Plugin,
  MarkdownView,
  Modal,
  Notice: class {
    constructor(x) {
      alerts.push(x);
    }
  },
  PluginSettingTab: class {},
  normalizePath: (x) => x,
  parseFrontMatterAliases: (m) => m?.aliases,
};
let main = {};
const dist = fs.readFileSync("main.js", "utf8");
new Function("module", "require", dist)(main, (x) => {
  assert.equal(x, "obsidian");
  return api;
});
const ConceptGlossaryHelper = main.exports.default;
async function setup(s = "用[[动态范围压缩|压缩]]平衡音量。") {
  alerts = [];
  clip = "";
  document.body.empty();
  let files = new Map();
  function add(path, text, aliases = []) {
    const f = {
      path,
      basename: path.split("/").pop().slice(0, -3),
      extension: "md",
      text,
      aliases,
    };
    files.set(path, f);
    return f;
  }
  const source = add("课.md", s);
  const view = Object.assign(new MarkdownView(), {
    file: source,
    getViewData: () => source.text,
    getMode: () => "preview",
    containerEl: document.body,
  });
  const app = {
    vault: {
      getFileByPath: (p) => files.get(p),
      getAbstractFileByPath: (p) => files.get(p),
      getMarkdownFiles: () => [...files.values()],
      createFolder: async () => {},
      read: async (f) => f.text,
      create: async (p, t) => {
        assert(!files.has(p));
        return add(p, t);
      },
      process: async (f, cb) => {
        f.text = cb(f.text);
      },
    },
    workspace: {
      on() {},
      getActiveViewOfType: () => view,
      getLeavesOfType: () => [{ view }],
      getLeaf: () => ({ openFile: async () => {} }),
    },
    metadataCache: {
      getFirstLinkpathDest: (n) =>
        [...files.values()].find(
          (f) => f.basename === n || f.path === n + ".md",
        ),
      getFileCache: (f) => ({
        links: hits(f.text).map((z) => ({
          position: { start: { offset: z.start } },
        })),
        frontmatter: { aliases: f.aliases },
      }),
    },
  };
  const plug = new ConceptGlossaryHelper(app);
  await plug.onload();
  function ui() {
    return plug.current.contentEl;
  }
  async function button(text) {
    await new Promise((resolve) => setImmediate(resolve));
    const b = [...ui().querySelectorAll("button")].find((x) =>
      x.textContent.includes(text),
    );
    assert(b, "missing " + text + " " + ui().textContent);
    assert(!b.hidden, "hidden " + text);
    await b.onclick();
    await new Promise((resolve) => setImmediate(resolve));
  }
  return { plug, source, button, add, view, files, ui };
}
test("only ordinary wikilinks, preserve display and table syntax", () => {
  const a =
    "---\nq: [[a]]\n---\n> [[b]]\n\x60[[c]]\x60 ![[d]] [[e#f]] [[g|词]]\n~~~\n[[q]]\n~~~\n|[[x\\|词]]|\n## 我的启发\n[[z]]";
  const l = hits(a);
  assert.equal(l.length, 2);
  assert.equal(link(l[1], "库/新.md"), "[[库/新\\|词]]");
  assert.equal(link(l[0], "库/新.md"), "[[库/新|词]]");
});
test("reject invalid paths", () => {
  for (const x of [
    "../x",
    "a/b",
    "a#b",
    "C:",
    "NUL.txt",
    "a.md",
    ".obsidian",
    "",
  ])
    assert.throws(() => checkName(x));
  assert.throws(() => folderName("a/../b"));
});
test("exclude embeds, header and plugin code", () => {
  for (const x of [
    "# test",
    "---\nx:1",
    "![[x]]",
    "\x60\x60\x60dataviewjs",
    "<iframe>",
    "",
  ])
    assert.throws(() => body(x));
});
test("ambiguous aliases are both presented", () => {
  assert.equal(
    candidates(
      ["音频", "文件"].map((v) => ({
        name: v,
        path: v + ".md",
        aliases: ["压缩"],
        domain: "示例",
      })),
      "压缩",
      "",
    ).length,
    2,
  );
});
test("unresolved click -> prompt -> paste -> preview -> write", async () => {
  const { plug, files, button, ui, source } = await setup();
  const a = document.body.createEl("a", { cls: "internal-link is-unresolved" });
  a.setAttribute("data-href", "动态范围压缩");
  let stopped = false;
  plug.click({
    target: a,
    button: 0,
    preventDefault() {
      stopped = true;
    },
    stopImmediatePropagation() {},
  });
  assert(stopped);
  await button("向 AI 提问");
  await button("复制问题");
  assert(clip.includes("平衡音量"));
  assert.equal(files.size, 1);
  assert(ui().textContent.includes("问题已复制"));
  plug.current.close();
  plug.resume();
  clip = "让过响的部分变小。";
  await button("粘贴回答");
  await button("预览");
  assert.equal(files.size, 1);
  await button("保存到词典");
  assert.match(files.get("概念词典/动态范围压缩.md").text, /平衡|过响/);
  assert(!plug.pending);
  assert.equal(source.text, "用[[动态范围压缩|压缩]]平衡音量。");
});
test("select only second occurrence; first remains unchanged", async () => {
  const { plug, source, button, add, view } =
    await setup("音频[[压缩]]和文件[[压缩]]");
  add("库/数据压缩.md", "abc", ["压缩"]);
  plug.pick(view, [plug.entries(view)[1]]);
  await button("数据压缩");
  await button("只改这一处");
  assert.equal(source.text, "音频[[压缩]]和文件[[库/数据压缩|压缩]]");
});
test("same name requires disambiguation, no overwrite", async () => {
  const { plug, source, button, add, ui } = await setup("文件[[压缩]]");
  const old = add("压缩.md", "音乐");
  plug.openAt();
  await button("新建词条");
  await button("向 AI 提问");
  await button("已有回答");
  enterResponse(ui(), "减少占用");
  await button("预览");
  assert(ui().textContent.includes("同名"));

  const box = ui().querySelector("input");
  box.value = "数据压缩";
  box.oninput();
  enterResponse(ui(), "减少占用");
  await button("预览");
  await button("保存到词典");
  assert.equal(source.text, "文件[[压缩]]");
  await button("只改这一处");
  assert.equal(source.text, "文件[[概念词典/数据压缩|压缩]]");
  assert.equal(old.text, "音乐");
});
test("stale source refused", async () => {
  const { plug, button, source, add, ui } = await setup();
  add("库/压缩器.md", "");
  plug.openAt();
  await button("压缩器");
  source.text += "编辑";
  await button("只改这一处");
  assert.match(ui().textContent, /变/);
  assert(!source.text.includes("压缩器"));
});
for (const changed of [true, false])
  test("append with concurrent edit " + changed, async () => {
    const { plug, button, add, ui } = await setup();
    let t = add("动态范围压缩.md", "旧内容");
    plug.openAt();
    await button("补充解释");
    await button("已有回答");
    enterResponse(ui(), "## 场景\n举例");
    await button("预览");
    if (changed) t.text += "X";
    await button("加到末尾");
    assert.equal(t.text, changed ? "旧内容X" : "旧内容\n\n## 场景\n举例\n");
  });
test("no outgoing runtime code", () =>
  assert(
    !/fetch\(|XMLHttpRequest|requestUrl\(|WebSocket\(|https?:\/\//.test(dist),
  ));

test("two hits on the same line show their exact position", async () => {
  const { plug, ui } = await setup("[[压缩]]音频再[[压缩]]文件");
  plug.openAt();
  const choices = [...ui().querySelectorAll("button")];
  assert.equal(choices.length, 2);
  assert.notEqual(choices[0].textContent, choices[1].textContent);
});
test("ordinary click on known target bypasses the dialog", async () => {
  const { plug } = await setup();
  let a = document.body.createEl("a", { cls: "internal-link" });
  a.setAttribute("data-href", "动态范围压缩");
  plug.click({ target: a, button: 0 });
  assert(!plug.current);
});
test("empty target is filled without creating a second file", async () => {
  const { plug, button, ui, files, add } = await setup();
  const dest = add("动态范围压缩.md", "");
  plug.openAt();
  await button("补充解释");
  await button("已有回答");
  enterResponse(ui(), "先把高峰降下来。");
  await button("预览");
  await button("保存到词典");
  assert.equal(files.size, 2);
  assert(dest.text.includes("先把高峰降下来"));
});
test("editing mode replaces selected span only", async () => {
  const { plug, view, add, source, button } = await setup("对人声做[[压缩]]。");
  add("音频/动态范围压缩.md", "正文");
  view.getMode = () => "source";
  view.editor = {
    getValue: () => source.text,
    offsetToPos: (n) => n,
    replaceRange: (v, a, b) =>
      (source.text = source.text.slice(0, a) + v + source.text.slice(b)),
  };
  plug.openAt(view, 5);
  await button("动态范围压缩");
  await button("只改这一处");
  assert.equal(source.text, "对人声做[[音频/动态范围压缩|压缩]]。");
});
test("protected quote and hand notes remain untouched", () => {
  assert.deepEqual(
    hits("> [!note]- 原文\n> [[渲染]]\n\n## 我的启发\n[[渲染]]"),
    [],
  );
});

test("prompt identifies the selected occurrence of a homonym", async () => {
  const { plug, button, ui, view } =
    await setup("人声[[压缩]]，文件[[压缩]]。");
  view.getMode = () => "source";
  plug.openAt(view, 13);
  await button("向 AI 提问");
  await button("修改");
  assert(
    ui().querySelector("textarea").value.includes("人声压缩，文件【压缩】。"),
  );
});

function enterResponse(el, text) {
  const ta = el.querySelector("textarea");
  ta.value = text;
  ta.dispatchEvent(new w.Event("input"));
}
test("two identical labels in a paragraph go straight to the clicked occurrence", async () => {
  const { plug, add, button, source, ui } = await setup(
    "对人声做[[压缩]]，把文件也做一次[[压缩]]。",
  );
  add("音频/动态范围压缩.md", "把响的声音压低。", ["压缩"]);
  add("文件/数据压缩.md", "文件占的空间更小。", ["压缩"]);
  const p = document.body.createEl("p");
  p.append("对人声做");
  p.createEl("a", { text: "压缩" });
  p.append("，把文件也做一次");
  const a = p.createEl("a", {
    text: "压缩",
    cls: "internal-link is-unresolved",
  });
  a.setAttribute("data-href", "压缩");
  p.append("。");
  plug.click({
    target: a,
    button: 0,
    preventDefault() {},
    stopImmediatePropagation() {},
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert(ui().textContent.includes("文件占的空间更小"));
  assert.equal(ui().querySelectorAll(".fg-picker button").length, 2);
  await button("数据压缩");
  await button("只改这一处");
  assert.equal(
    source.text,
    "对人声做[[压缩]]，把文件也做一次[[文件/数据压缩|压缩]]。",
  );
});
test("no automatic clipboard access or new note, pasting the question is caught", async () => {
  const { plug, button, ui, files } = await setup("加一点[[缓动]]");
  plug.openAt();
  assert.equal(clip, "");
  await button("向 AI 提问");
  await button("复制问题");
  await button("粘贴回答");
  assert(ui().textContent.includes("还没复制回答"));
  assert.equal(files.size, 1);
});
test("edit before copying, and cancel a save without touching the file", async () => {
  const { plug, button, ui, files } = await setup("保密[[例子]]");
  plug.openAt();
  await button("向 AI 提问");
  await button("修改");
  enterResponse(ui(), "只复制这条");
  await button("复制问题");
  assert.equal(clip, "只复制这条");
  enterResponse(ui(), "解释");
  await button("预览");
  await button("返回修改");
  assert.equal(ui().querySelector("textarea").value, "解释");
  assert.equal(files.size, 1);
});

const skillCard = [
  "---",
  "type: 概念词典",
  "domain: 动画",
  "aliases: [Easing, 缓动效果]",
  "created: 2026-12-21",
  "---",
  "# 缓动",
  "",
  "## 一句话解释",
  "快停下时，每一帧走得更短。",
  "",
  " > [!note]- 看示例",
  "> \x60\x60\x60mermaid",
  "> flowchart LR",
  "> A --> B",
  "> \x60\x60\x60",
].join("\n");
test("copy only the skill invocation and selected sentence", async () => {
  const { plug, button } = await setup("给片头加一点[[缓动]]。");
  plug.openAt();
  await button("向 AI 提问");
  await button("复制问题");
  assert.equal(
    clip,
    "请调用 obsidian-concept-glossary，解释「缓动」，用符合原句含义的完整术语作标题。\n\n给片头加一点【缓动】。",
  );
});
test("full skill output including callout Mermaid round-trips without duplicate heading", async () => {
  const { plug, ui, button, files } = await setup("给片头加一点[[缓动]]。");
  plug.openAt();
  await button("向 AI 提问");
  await button("已有回答");
  enterResponse(ui(), "\x60\x60\x60markdown\n" + skillCard + "\n\x60\x60\x60");
  await button("预览");
  assert(ui().textContent.includes("Easing"));
  await button("返回修改");
  assert(ui().querySelector("textarea").value.includes("aliases:"));
  await button("预览");
  await button("保存到词典");
  const txt = files.get("概念词典/缓动.md").text;
  assert.equal(txt.match(/^# 缓动$/gm).length, 1);
  for (const part of [
    "domain:",
    "动画",
    "Easing",
    "created:",
    "2026-12-21",
    "mermaid",
    "flowchart LR",
  ])
    assert(txt.includes(part));
  assert(!txt.includes("cssclasses"));
});
test("supplement request does not expose prior note or overwrite frontmatter", async () => {
  const { plug, button, add, ui } = await setup("给片头加一点[[缓动]]。");
  const target = add("缓动.md", "---\ndomain: 设计\n---\n# 缓动\n不复制旧文");
  plug.openAt();
  await button("补充解释");
  await button("复制问题");
  assert(
    clip.includes("obsidian-concept-glossary") &&
      clip.includes("补充") &&
      !clip.includes("不复制旧文"),
  );
  enterResponse(ui(), skillCard);
  await button("预览");
  await button("加到末尾");
  assert(target.text.includes("domain: 设计"));
  assert(!target.text.includes("Easing"));
  assert.equal(target.text.match(/^# 缓动$/gm).length, 1);
});
test("never accept unsupported plugins, incomplete diagrams or embeds in pasted titles", () => {
  for (const v of [
    "# ![[other]]\nText",
    "> \x60\x60\x60dataviewjs\n> x\n> \x60\x60\x60",
    "> \x60\x60\x60mermaid\n> graph LR",
    "---\nx: y\n---\n# 解释\nok",
  ]) {
    assert.throws(() => core.exports.readEntry(v, api.parseYaml));
  }
});

test("read a bare title and a plain answer, preserve nested code comments", () => {
  const read = (s) => core.exports.readEntry(s, api.parseYaml);
  const result = read("# 缓动\n\n先快后慢。");
  assert.deepEqual(result, {
    text: "先快后慢。",
    meta: ["type: 概念词典"],
    heading: "缓动",
  });
  assert.equal(read("自己写的解释").text, "自己写的解释");
  assert(
    read("\x60\x60\x60python\n# 示例\nprint(1)\n\x60\x60\x60").text.includes(
      "示例",
    ),
  );
});

test("guide waits for the reader and dismissal leaves the vault alone", async () => {
  const { plug, ui, button, files, source } = await setup("片头加点[[缓动]]。");
  let calls = 0;
  plug.provider = {
    prepare: async () => {
      calls++;
      return "等待复制";
    },
  };
  plug.openAt();
  assert(plug.current.title.includes("还没有对应的词条"));
  assert.equal(ui().querySelectorAll(".fg-choices button").length, 3);
  assert(!ui().querySelector(".fg-prompt"));
  assert.equal(calls, 0);
  await button("向 AI 提问");
  assert.equal(calls, 1);
  await button("返回");
  await button("新建空白词条");
  await button("返回");
  await button("链接到已有笔记");
  await button("返回");
  await button("继续阅读");
  assert(!plug.current);
  assert.equal(files.size, 1);
  assert.equal(clip, "");
  assert.equal(source.text, "片头加点[[缓动]]。");
});
test("blank is a zero-byte file opened in a new editor", async () => {
  const { plug, button, source, files } = await setup("给字加[[缓动]]。");
  let opened;
  plug.app.workspace.getLeaf = (kind) => ({
    openFile: async (file, opts) => {
      opened = [kind, file.path, opts.state.mode];
    },
  });
  plug.openAt();
  await button("新建空白词条");
  assert.equal(files.size, 1);
  await button("创建并打开");
  assert.deepEqual(opened, ["tab", "概念词典/缓动.md", "source"]);
  assert.equal(files.get("概念词典/缓动.md").text, "");
  assert.equal(source.text, "给字加[[缓动]]。");
  assert.equal(clip, "");
});
test("custom blank entry binds only the selected word and preserves label", async () => {
  const { plug, view, ui, button, source, files } =
    await setup("人声[[压缩]]和文件[[压缩]]");
  plug.pick(view, [plug.entries(view)[1]]);
  await button("新建空白词条");
  const input = ui().querySelector("input");
  input.value = "数据压缩";
  input.oninput();
  await button("创建并链接");
  assert.equal(files.get("概念词典/数据压缩.md").text, "");
  assert.equal(source.text, "人声[[压缩]]和文件[[概念词典/数据压缩|压缩]]");
});
test("blank creation refuses a raced filename or source edit", async () => {
  for (const race of [true, false]) {
    const { plug, button, source, files, add, ui } =
      await setup("给字加[[缓动]]。");
    plug.openAt();
    await button("新建空白词条");
    if (race) add("另一处/缓动.md", "别覆盖");
    else source.text += "改过";
    await button("创建并打开");
    assert(!files.has("概念词典/缓动.md"));
    assert(ui().querySelector(".fg-error"));
    if (race) assert.equal(files.get("另一处/缓动.md").text, "别覆盖");
  }
});
test("search from the guide lets the reader choose an unrelated note", async () => {
  const { plug, button, ui, add, source } = await setup("给字加[[缓动]]。");
  add("动画/速度曲线.md", "动画解释");
  plug.openAt();
  await button("链接到已有笔记");
  const q = ui().querySelector("input");
  q.value = "速度";
  q.oninput();
  await button("速度曲线");
  await button("只改这一处");
  assert.equal(source.text, "给字加[[动画/速度曲线|缓动]]。");
});

async function lookup() {
  const x = await setup("给人声加点[[压缩]]。");
  x.plug.openAt();
  await x.button("向 AI 提问");
  assert(!x.ui().querySelector("input"));
  await x.button("复制问题");
  return x;
}
const answer = "# 动态范围压缩\n\n把特别响的几个字压低一点。";
test("choose a specific name before preview, then confirm exactly one link", async () => {
  const { ui, button, files, source } = await lookup();
  const input = ui().querySelector("input");
  assert(input.required);
  assert.equal(input.value, "压缩");
  assert(input.compareDocumentPosition(ui().querySelector("textarea")) & 4);
  clip = answer;
  await button("粘贴回答");
  assert.equal(input.value, "压缩");
  await button("预览");
  assert(ui().querySelector(".fg-error"));
  await button("用「动态范围压缩」");
  assert.equal(input.value, "动态范围压缩");
  await button("预览");
  await button("返回修改");
  assert.equal(ui().querySelector("input").value, "动态范围压缩");
  await button("预览");
  await button("保存到词典");
  assert.equal(files.size, 2);
  assert(
    files.get("概念词典/动态范围压缩.md").text.includes("# 动态范围压缩\n"),
  );
  assert.equal(source.text, "给人声加点[[压缩]]。");
  await button("只改这一处");
  assert.equal(source.text, "给人声加点[[概念词典/动态范围压缩|压缩]]。");
});
test("original term remains an explicit choice when the heading differs", async () => {
  const { ui, button, files } = await lookup();
  enterResponse(ui(), answer);
  await button("保留「压缩」");
  await button("预览");
  await button("保存到词典");
  const text = files.get("概念词典/压缩.md").text;
  assert(text.includes("# 压缩\n"));
  assert(!text.includes("# 动态范围压缩"));
});
test("manual name survives a paste, returning to question and reopening the draft", async () => {
  const { ui, button, files, plug } = await lookup();
  const field = ui().querySelector("input");
  field.value = "人声动态压缩";
  field.oninput();
  enterResponse(ui(), answer);
  assert.equal(field.value, "人声动态压缩");
  await button("回到问题");
  await button("已有回答");
  assert.equal(ui().querySelector("input").value, "人声动态压缩");
  plug.current.close();
  plug.resume();
  assert.equal(ui().querySelector("input").value, "人声动态压缩");
  await button("预览");
  await button("保存到词典");
  assert(
    files.get("概念词典/人声动态压缩.md").text.includes("# 人声动态压缩\n"),
  );
});
test("empty, invalid and duplicate names never write files", async () => {
  const { ui, button, add, files } = await lookup();
  add("音频/动态范围压缩.md", "原笔记");
  const field = ui().querySelector("input");
  enterResponse(ui(), answer);
  for (const name of [" ", "../压缩", "动态范围压缩"]) {
    field.value = name;
    field.oninput();
    await button("预览");
    assert(ui().querySelector(".fg-error"));
    assert.equal(files.size, 2);
  }
  assert.equal(files.get("音频/动态范围压缩.md").text, "原笔记");
});
test("a wrapped title is recognized while a section or an unsafe filename is not", () => {
  const suggest = core.exports.suggestedName;
  assert.equal(
    suggest("\x60\x60\x60markdown\n" + skillCard + "\n\x60\x60\x60"),
    "缓动",
  );
  assert.equal(suggest("# **文件压缩**\n解释"), "文件压缩");
  for (const raw of [
    "## 场景\n示例",
    "# A/B\n示例",
    "这就是压缩。",
    "# ../file\n示例",
  ])
    assert.equal(suggest(raw), "");
});
test("existing entries remain append-only, with no name field", async () => {
  const { plug, ui, button, add } = await setup("给人声加点[[压缩]]。");
  add("动态/压缩.md", "原来的说明");
  plug.openAt();
  await button("补充解释");
  await button("已有回答");
  assert(!ui().querySelector("input"));
  enterResponse(ui(), answer);
  assert(!ui().querySelector(".fg-names"));
});
