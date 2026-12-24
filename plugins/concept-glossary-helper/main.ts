import {
  App,
  Plugin,
  MarkdownView,
  TFile,
  Modal,
  Notice,
  PluginSettingTab,
  Setting,
  parseFrontMatterAliases,
  parseYaml,
  normalizePath,
  setIcon,
} from "obsidian";
import {
  readEntry,
  suggestedName,
  plain,
  excerpt,
  candidates,
  checkName,
  folderName,
  hits,
  Hit,
  Item,
  link,
  ManualProvider,
  merged,
  Provider,
  revised,
} from "./core";
type Session = {
  source: TFile;
  path: string;
  original: string;
  hit: Hit;
  name: string;
  context: string;
  target?: TFile;
  targetPath?: string;
  prompt?: string;
  answer?: string;
  draftName?: string;
  keptFor?: string;
  copied?: boolean;
};
function msg(x: unknown) {
  new Notice(x instanceof Error ? x.message : String(x));
}
function btn(
  el: HTMLElement,
  title: string,
  fn: () => unknown,
  active = false,
) {
  const b = el.createEl("button", {
    text: title,
    cls: active ? "mod-cta" : "",
  });
  b.onclick = async () => {
    if (b.disabled) return;
    b.closest(".fg-ui")?.querySelector(".fg-error")?.remove();
    b.disabled = true;
    try {
      await fn();
    } catch (e) {
      const panel = b.closest(".fg-ui");
      if (panel) {
        panel.querySelector(".fg-error")?.remove();
        const tip = panel.createDiv({
          cls: "fg-error",
          text: e instanceof Error ? e.message : String(e),
        });
        tip.setAttribute("role", "alert");
        tip.scrollIntoView?.({ block: "nearest" });
      } else msg(e);
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
function area(el: HTMLElement, text: string, rows = 5) {
  const t = el.createEl("textarea");
  t.rows = rows;
  t.value = text;
  return t;
}
function desc(el: HTMLElement, text: string) {
  return el.createEl("p", { text, cls: "fg-muted" });
}
function icon(el: HTMLElement, id: string) {
  const span = el.createEl("span", { cls: "fg-icon" });
  span.setAttribute("aria-hidden", "true");
  setIcon(span, id);
  el.prepend(span);
  return el;
}
function secondary(
  el: HTMLElement,
  label: string,
  fn: () => unknown,
  id?: string,
) {
  const b = btn(el, label, fn);
  b.addClass("fg-link");
  if (id) icon(b, id);
  return b;
}
function panel(modal: Modal, title: string) {
  modal.modalEl?.addClass("fg-window");
  modal.setTitle(title);
  const el = modal.contentEl;
  el.addClass("fg-ui");
  el.empty();
  el.scrollTop = 0;
  return el;
}
function mark(el: HTMLElement, text: string) {
  const parts = text.match(/^([\s\S]*?)【([^】]+)】([\s\S]*)$/);
  if (!parts) {
    el.textContent = text;
    return;
  }
  el.append(parts[1]);
  el.createEl("mark", {
    text: parts[2],
    cls: parts[2].length <= 10 ? "fg-short" : "",
  });
  el.append(parts[3]);
}
function quote(el: HTMLElement, s: Session) {
  mark(el.createDiv({ cls: "fg-quote" }), s.context);
}
function clicked(a: Element, list: Hit[]) {
  if (list.length < 2) return list;
  const block = a.closest("p,li,td,h1,h2,h3,h4,h5,h6");
  if (!block) return list;
  const range = a.ownerDocument.createRange();
  range.selectNodeContents(block);
  range.setEndBefore(a);
  const left = range.toString().trimStart().slice(-32);
  range.selectNodeContents(block);
  range.setStartAfter(a);
  const right = range.toString().trimEnd().slice(0, 32);
  if (left.length + right.length < 3) return list;
  const hits = list.filter(
    (h) =>
      h.label === a.textContent &&
      plain(h.context).includes(left + "【" + h.label + "】" + right),
  );
  return hits.length === 1 ? hits : list;
}
function filterHits(list: Hit[], pos: number) {
  return list.filter((x) => x.start <= pos && pos < x.end);
}
export default class ConceptGlossaryHelper extends Plugin {
  folder = "概念词典";
  capture = true;
  provider: Provider = new ManualProvider();
  pending?: Session;
  current?: Modal;
  async onload() {
    const prefs = await this.loadData();
    this.folder = prefs?.folder || this.folder;
    this.capture = prefs?.capture !== false;
    this.addSettingTab(new Prefs(this.app, this));
    this.addCommand({
      id: "inspect",
      name: "查词或更改链接",
      callback: () => this.openAt(),
    });
    this.addCommand({
      id: "resume",
      name: "继续上次查词",
      callback: () => this.resume(),
    });
    this.addCommand({
      id: "forget",
      name: "放弃上次没存的回答",
      callback: () => {
        this.pending = undefined;
        this.current?.close();
        new Notice("已清除上次的问题和草稿。");
      },
    });
    this.addRibbonIcon("book-open", "概念词典助手 · 继续查词", () => this.resume());
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, info) => {
        if (!(info instanceof MarkdownView)) return;
        const pos = editor.posToOffset(editor.getCursor());
        menu.addItem((i) =>
          i
            .setTitle("概念词典助手 · 查词或更改链接")
            .setIcon("book-open")
            .onClick(() => this.openAt(info, pos)),
        );
      }),
    );
    this.registerDomEvent(
      document,
      "click",
      (e: MouseEvent) => {
        if (
          e.button !== 0 ||
          e.ctrlKey ||
          e.metaKey ||
          e.shiftKey ||
          e.defaultPrevented ||
          !this.capture
        )
          return;
        const a = (e.target as HTMLElement)?.closest?.("a.internal-link");
        if (
          !a ||
          a.closest(
            ".markdown-embed, .internal-embed,.callout,.frontmatter,.metadata-container",
          )
        )
          return;
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        const href = a.getAttribute("data-href");
        if (
          !view?.file ||
          !view.containerEl.contains(a) ||
          view.getMode() !== "preview" ||
          !href ||
          /[#^]/.test(href)
        )
          return;
        if (!e.altKey && !a.classList.contains("is-unresolved")) return;
        const marker = href.replace(/\.md$/i, "");
        const matches = this.entries(view).filter(
          (x) => this.dest(x) === marker,
        );
        if (!matches.length) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.pick(view, clicked(a, matches));
      },
      { capture: true },
    );
  }
  onunload() {
    this.current?.close();
    this.pending = undefined;
  }
  dest(h: Hit) {
    return h.raw.slice(2, -2).split(/\\?\|/)[0].trim().replace(/\.md$/i, "");
  }
  entries(v: MarkdownView) {
    const f = v.file;
    if (!f) return [];
    const cache = this.app.metadataCache.getFileCache(f);
    if (
      !cache?.links ||
      cache.frontmatter?.type === "消歧入口" ||
      /(^|\/)(?:templates|skills|模板)(\/|$)/i.test(f.path)
    )
      return [];
    const positions = new Set(cache.links.map((x) => x.position.start.offset));
    return hits(v.getViewData()).filter((h) => positions.has(h.start));
  }
  index(): Item[] {
    return this.app.vault
      .getMarkdownFiles()
      .filter((f) => !/(^|\/)(templates|skills|模板)(\/|$)/i.test(f.path))
      .map((f) => {
        const m = this.app.metadataCache.getFileCache(f)?.frontmatter;
        return {
          path: f.path,
          name: f.basename,
          aliases: ((m && parseFrontMatterAliases(m)) || []).filter(
            (a) => typeof a === "string",
          ),
          domain: String(m?.domains || m?.domain || ""),
        };
      });
  }
  resume() {
    if (this.pending) this.launch(this.pending);
    else this.openAt();
  }
  launch(s: Session) {
    this.current?.close();
    this.current = new Desk(this, s);
    this.current.open();
  }
  openAt(
    v = this.app.workspace.getActiveViewOfType(MarkdownView),
    pos?: number,
  ) {
    if (!v?.file) {
      new Notice("先打开一篇课程笔记。");
      return;
    }
    const all = this.entries(v);
    if (!all.length) {
      new Notice("这页没找到可以查的词。刚加了链接的话，请稍等一下再试。");
      return;
    }
    const found =
      v.getMode() === "source"
        ? filterHits(all, pos ?? v.editor.posToOffset(v.editor.getCursor()))
        : [];
    this.pick(v, found.length ? found : all);
  }
  pick(v: MarkdownView, list: Hit[]) {
    const source = v.file!,
      original = v.getViewData(),
      path = source.path;
    const start = (h: Hit) => {
      if (v.file !== source || v.getViewData() !== original) {
        new Notice("笔记刚刚有改动，请重新选择。");
        return;
      }
      const target = this.app.metadataCache.getFirstLinkpathDest(
        this.dest(h),
        path,
      );
      const s: Session = {
        source,
        path,
        original,
        hit: h,
        name: h.term,
        context: plain(h.context),
      };
      if (target && target !== source && target.extension === "md") {
        s.target = target;
        s.targetPath = target.path;
        s.name = target.basename;
      }
      this.launch(s);
    };
    if (list.length === 1) return start(list[0]);
    this.current?.close();
    const modal = (this.current = new Modal(this.app));
    const el = panel(
      modal,
      list.every((h) => h.label === list[0].label)
        ? "你点的是哪一处「" + list[0].label + "」？"
        : "想查哪个词？",
    );
    const area = el.createDiv({ cls: "fg-picker" });
    for (const [idx, h] of list.entries()) {
      const b = btn(area, "", () => {
        modal.close();
        start(h);
      });
      b.createEl("small", {
        text:
          "第 " +
          h.line +
          " 行" +
          (list.some((other) => other !== h && other.line === h.line)
            ? " · 第 " +
              (1 +
                list.slice(0, idx).filter((other) => other.line === h.line)
                  .length) +
              " 处"
            : ""),
      });
      mark(b.createDiv(), plain(h.context));
    }
    modal.open();
  }
  async bind(s: Session, f: TFile) {
    const { vault, workspace } = this.app;
    if (
      s.source.path !== s.path ||
      vault.getFileByPath(s.path) !== s.source ||
      f.path !== s.targetPath ||
      vault.getFileByPath(f.path) !== f ||
      f === s.source
    )
      throw Error("笔记被移走或删掉了。请回到原文重新选。");
    const v = workspace.getActiveViewOfType(MarkdownView);
    const next = link(s.hit, f.path);
    if (next === s.hit.raw) return;
    const check = (text: string) => {
      if (text !== s.original)
        throw Error("原文变了，链接没改。请再点一次这个词。");
      return revised(text, s.hit, next);
    };
    if (v?.file === s.source && v.getMode() === "source") {
      const ed = v.editor;
      check(ed.getValue());
      ed.replaceRange(
        next,
        ed.offsetToPos(s.hit.start),
        ed.offsetToPos(s.hit.end),
      );
    } else {
      if (
        workspace
          .getLeavesOfType("markdown")
          .some(
            (l) =>
              l.view instanceof MarkdownView &&
              l.view.file === s.source &&
              l.view.getViewData() !== s.original,
          )
      )
        throw Error("原文变了，链接没改。请再点一次这个词。");
      await vault.process(s.source, check);
    }
  }
}
class Desk extends Modal {
  private rev = 0;
  private fresh = false;
  private previous?: Session;
  private lastSearch?: string;
  constructor(
    private plug: ConceptGlossaryHelper,
    private s: Session,
  ) {
    super(plug.app);
  }
  onOpen() {
    if (this.plug.pending === this.s)
      void this.importText(!!this.s.target).catch((e) => {
        this.home();
        msg(e);
      });
    else this.home();
  }
  onClose() {
    this.rev++;
    this.contentEl.empty();
    if (this.plug.current === this) this.plug.current = undefined;
  }
  head(title: string) {
    this.rev++;
    return panel(this, title);
  }
  footer(el: HTMLElement) {
    return el.createDiv({ cls: "fg-actions" });
  }
  home() {
    const { s, plug } = this,
      t = s.target;
    if (t) {
      const el = this.head("「" + s.hit.label + "」现在连到这里");
      quote(el, s);
      const current = el.createDiv({ cls: "fg-current" });
      current.createEl("strong", { text: t.basename });
      this.snippet(current, t);
      const row = this.footer(el);
      btn(row, "打开笔记", async () => {
        this.checkTarget();
        this.close();
        await this.app.workspace.getLeaf("tab").openFile(t);
      });
      icon(
        btn(row, "补充解释", () => this.ask(true), true),
        "plus",
      );
      const bar = el.createDiv({ cls: "fg-bar" });
      secondary(bar, "连错了，换一篇", () => this.search(), "arrow-right-left");
      secondary(bar, "新建词条", () => this.newMeaning(), "file-plus");

      return;
    }
    const found = candidates(plug.index(), s.hit.label, s.path);
    if (!this.fresh && found.length) this.search(false, found);
    else this.guide();
  }
  newMeaning() {
    this.previous = this.s;
    const s = (this.s = { ...this.s });
    this.fresh = true;
    s.target = undefined;
    s.targetPath = undefined;
    s.name = s.hit.term;
    s.prompt = undefined;
    s.answer = undefined;
    s.draftName = undefined;
    s.keptFor = undefined;
    s.copied = false;
    this.guide();
  }
  guide() {
    const s = this.s;
    const el = this.head(
      this.fresh
        ? "为「" + s.hit.label + "」新建词条"
        : "「" + s.hit.label + "」还没有对应的词条",
    );
    quote(el, s);
    el.createDiv({ cls: "fg-question", text: "你想怎么做？" });
    const choices = el.createDiv({ cls: "fg-choices" });
    const option = (title: string, detail: string, fn: () => unknown) => {
      const b = btn(choices, "", fn);
      b.createEl("strong", { text: title });
      b.createEl("span", { cls: "fg-detail", text: detail });
      icon(b, "chevron-right");
    };
    option("向 AI 提问", "复制带原句的问题，回来粘贴回答。", () =>
      this.ask(false),
    );
    option("新建空白词条", "自己写解释，也可以留到以后再写。", () =>
      this.blank(),
    );
    option("链接到已有笔记", "找找以前写过的解释。", () => this.search());
    const end = el.createDiv({ cls: "fg-dismiss" });
    if (this.fresh && this.previous)
      secondary(
        end,
        "返回",
        () => {
          this.s = this.previous!;
          this.fresh = false;
          this.home();
        },
        "arrow-left",
      );
    secondary(end, "继续阅读", () => this.close());
  }
  async createNew(path: string, text: string) {
    const { vault } = this.app;
    this.checkNew(path);
    const dir = path.slice(0, path.lastIndexOf("/"));
    if (!vault.getAbstractFileByPath(dir)) await vault.createFolder(dir);
    this.checkNew(path);
    return vault.create(path, text);
  }
  blank() {
    const s = this.s,
      el = this.head("新建空白词条");
    quote(el, s);
    const label = el.createEl("label", { cls: "fg-field", text: "词条名" });
    const input = label.createEl("input", { type: "text" });
    input.value = s.name;
    const dir = folderName(this.plug.folder);
    const pathText = el.createEl("small");
    const note = el.createDiv({ cls: "fg-hint" });
    const row = this.footer(el);
    btn(row, "返回", () => this.home());
    const needsBind = (name: string) =>
      this.plug.dest(s.hit) !== name ||
      !!s.targetPath ||
      !!this.app.metadataCache.getFirstLinkpathDest(
        this.plug.dest(s.hit),
        s.path,
      );
    const create = btn(
      row,
      "创建并打开",
      async () => {
        const name = input.value.trim();
        checkName(name);
        const path = normalizePath(dir + "/" + name + ".md");
        const linkIt = needsBind(name);
        if (linkIt !== shownBind) {
          update();
          throw Error("链接刚刚变了。请确认下面的操作。");
        }
        const { workspace, vault } = this.app;
        if (
          vault.getFileByPath(s.path) !== s.source ||
          s.source.path !== s.path ||
          (await vault.read(s.source)) !== s.original ||
          workspace
            .getLeavesOfType("markdown")
            .some(
              (l) =>
                l.view instanceof MarkdownView &&
                l.view.file === s.source &&
                l.view.getViewData() !== s.original,
            )
        )
          throw Error("原文变了。请回到笔记，再点一次这个词。");
        if (!create.isConnected || input.value.trim() !== name) return;
        const file = await this.createNew(path, "");
        let status = "已新建「" + name + "」。";
        if (linkIt) {
          try {
            await this.plug.bind({ ...s, targetPath: path }, file);
          } catch {
            status = "已创建空白词条，但原链接没改。请回到原文重新选择。";
          }
        }
        this.finish(status);
        await workspace
          .getLeaf("tab")
          .openFile(file, { active: true, state: { mode: "source" } });
      },
      true,
    );
    let shownBind = false;
    const taken = new Set(
      this.app.vault.getMarkdownFiles().map((f) => f.basename.toLowerCase()),
    );
    const multiple =
      s.original.split(s.hit.raw).length > 2 ||
      Object.values(this.app.metadataCache.unresolvedLinks || {}).reduce(
        (count, row) => count + (row[this.plug.dest(s.hit)] || 0),
        0,
      ) > 1;
    const update = () => {
      const name = input.value.trim();
      el.querySelector(".fg-error")?.remove();
      pathText.textContent = "保存到 " + dir + "/" + name + ".md";
      shownBind = needsBind(name);
      create.textContent = shownBind ? "创建并链接" : "创建并打开";
      create.disabled = !name;
      note.textContent = shownBind
        ? "只把原文中这处「" + s.hit.label + "」连到新词条，显示的文字不变。"
        : multiple
          ? "别处也有同名链接。意思不同的话，请给这篇笔记起个更具体的名字。"
          : "";
      if (name && taken.has(name.toLowerCase())) {
        note.textContent = "已有同名笔记，请换一个更具体的名字。";
        create.disabled = true;
      }
    };
    input.oninput = update;
    update();
    input.focus();
    input.select();
  }
  snippet(el: HTMLElement, f: TFile) {
    const p = el.createDiv({ cls: "fg-snippet" });
    const vault = this.app.vault;
    void (vault.cachedRead ? vault.cachedRead(f) : vault.read(f))
      .then((text) => {
        p.textContent = excerpt(text) || "这篇笔记还没有正文。";
      })
      .catch(() => {
        p.textContent = "暂时读不到这篇笔记。";
      });
  }
  search(manual = true, found?: ReturnType<typeof candidates>) {
    const { s } = this;
    const el = this.head(
      manual ? "选一篇笔记" : "「" + s.hit.label + "」还没连到笔记",
    );
    quote(el, s);
    if (!manual)
      el.createDiv({
        cls: "fg-question",
        text: "这里的「" + s.hit.label + "」指什么？",
      });
    const all = manual ? this.plug.index() : [];
    let query: HTMLInputElement | undefined;
    if (manual) {
      query = el.createEl("input", {
        type: "text",
        placeholder: "搜笔记名、别名或领域",
      });
      query.setAttribute("aria-label", "搜索笔记");
      query.value = this.lastSearch ?? s.hit.label;
      query.oninput = () => {
        this.lastSearch = query!.value;
        draw();
      };
    }
    const box = el.createDiv({ cls: "fg-picker" });
    const draw = () => {
      box.empty();
      const rows = found ?? candidates(all, query?.value || "", s.path);
      if (!rows.length) desc(box, "没搜到。换个词试试，或者写一篇新解释。");
      for (const { i } of rows.slice(0, manual ? 12 : 4)) {
        const f = this.app.vault.getFileByPath(i.path);
        if (!f) continue;
        const b = btn(box, "", () => {
          if (f.path !== i.path || this.app.vault.getFileByPath(i.path) !== f)
            throw Error("笔记刚改过名字，请重新搜索。");
          this.bindPreview(f, manual ? "search" : "home");
        });
        const title = b.createDiv({ cls: "fg-name" });
        title.createEl("strong", { text: i.name });
        if (i.domain)
          title.createEl("span", { text: i.domain, cls: "fg-chip" });
        if (rows.some((x) => x.i.name === i.name && x.i.path !== i.path))
          b.createEl("small", { text: i.path });
        this.snippet(b, f);
        icon(b, "chevron-right");
      }
      if (manual && rows.length > 12)
        desc(box, "还有 " + (rows.length - 12) + " 篇。多输几个字，缩小范围。");
    };
    draw();
    const bar = el.createDiv({ cls: "fg-bar" });
    if (manual)
      secondary(
        bar,
        "返回",
        () => (s.answer ? this.importText(!!s.target) : this.home()),
        "arrow-left",
      );
    else {
      secondary(bar, "向 AI 提问", () => this.ask(false));
      secondary(bar, "新建空白词条", () => this.blank());
      secondary(bar, "搜索笔记", () => this.search());
    }
    if (manual)
      secondary(bar, "新建词条", () => this.newMeaning(), "file-plus");
    else secondary(bar, "继续阅读", () => this.close());
    if (query) {
      query.focus();
      query.select();
    }
  }
  checkTarget() {
    const t = this.s.target;
    if (
      !t ||
      t === this.s.source ||
      this.s.targetPath !== t.path ||
      this.app.vault.getFileByPath(t.path) !== t
    )
      throw Error("找不到刚才那篇笔记了。请回到原文重新选。");
    return t;
  }
  async ask(existing: boolean, edit = false) {
    const { s, plug } = this;
    const el = this.head(existing ? "补充「" + s.name + "」" : s.name);
    const ticket = this.rev;
    try {
      const extra =
        existing && !!(await this.app.vault.read(this.checkTarget())).trim();
      const text =
        s.prompt ??
        (await plug.provider.prepare({
          target: s.name,
          surface: s.hit.label,
          context: s.context,
          extra,
        }));
      if (ticket !== this.rev) return;
      const meta = el.createDiv({ cls: "fg-label" });
      meta.createEl("span", { text: "提问内容" });
      const card = el.createDiv({ cls: "fg-card fg-prompt" });
      if (edit) {
        const box = area(card, text, 7);
        box.setAttribute("aria-label", "修改问题");
        box.oninput = () => {
          s.prompt = box.value;
        };
        secondary(meta, "改好了", () => this.ask(existing), "check");
        box.focus();
      } else {
        for (const [i, para] of text.split("\n\n").entries()) {
          const p = card.createEl("p");
          if (i === 1) mark(p, para);
          else p.textContent = para;
        }
        secondary(meta, "修改", () => this.ask(existing, true), "pencil");
      }
      if (plug.pending && plug.pending !== s)
        desc(el, "继续复制会替换上一次的提问和草稿。");
      const row = this.footer(el);
      btn(row, "已有回答", () => this.importText(existing));
      icon(
        btn(
          row,
          "复制问题",
          async () => {
            s.prompt = s.prompt ?? text;
            if (!s.prompt.trim())
              throw Error("问题还是空的，先写下想问的内容。");
            try {
              await navigator.clipboard.writeText(s.prompt);
            } catch {
              await this.ask(existing, true);
              const ta = this.contentEl.querySelector("textarea");
              ta?.select();
              throw Error(
                "没能自动复制。按 Ctrl+C 复制选中的问题，回来点「已有回答」。",
              );
            }
            s.copied = true;
            plug.pending = s;
            if (ticket === this.rev) await this.importText(existing);
          },
          true,
        ),
        "copy",
      );
      const bar = el.createDiv({ cls: "fg-bar" });
      secondary(bar, "返回", () => this.home(), "arrow-left");
    } catch (e) {
      if (ticket === this.rev)
        desc(el, e instanceof Error ? e.message : String(e));
    }
  }
  bindPreview(f: TFile, back: "search" | "home" | "saved" = "home") {
    const s = this.s,
      path = f.path;
    const el = this.head("链接到「" + f.basename + "」？");
    quote(el, s);
    const tile = el.createDiv({ cls: "fg-current" });
    tile.createEl("strong", { text: f.basename });
    this.snippet(tile, f);
    tile.createEl("small", { text: path });
    desc(el, "原文仍然显示「" + s.hit.label + "」。");
    const row = this.footer(el);
    btn(row, back === "saved" ? "保留原链接" : "返回", () =>
      back === "saved"
        ? this.finish("词条已保存，原文没改。")
        : back === "search"
          ? this.search()
          : this.home(),
    );
    btn(
      row,
      "只改这一处",
      async () => {
        await this.plug.bind({ ...s, targetPath: path }, f);
        this.finish("已连到「" + f.basename + "」。");
      },
      true,
    );
  }
  async importText(existing: boolean) {
    const s = this.s,
      t = existing ? this.checkTarget() : undefined;
    const ticket = this.rev;
    const before = t ? await this.app.vault.read(t) : "";
    if (ticket !== this.rev) return;
    const el = this.head(
      t ? (before.trim() ? "补充「" : "填写「") + s.name + "」" : "新建词条",
    );
    if (s.copied && !s.answer) {
      const line = el.createDiv({ cls: "fg-success", text: "问题已复制" });
      icon(line, "check-circle");
    } else if (before.trim()) desc(el, "这段话会加在原笔记末尾。");
    const field = t
      ? null
      : el.createEl("label", { cls: "fg-field fg-entry-name", text: "词条名" });
    const nameInput = field?.createEl("input", { type: "text" });
    const hints = field ? el.createDiv({ cls: "fg-names" }) : null;
    if (nameInput) {
      nameInput.required = true;
      nameInput.setAttribute("aria-label", "词条名");
      nameInput.value = s.draftName ?? s.name;
      nameInput.placeholder = "填入词条名";
      hints!.setAttribute("aria-live", "polite");
      el.createEl("div", { cls: "fg-answer-label", text: "回答" });
    }
    const box = area(el, s.answer || "", 6);
    const refreshNames = () => {
      if (!nameInput || !hints) return;
      hints.empty();
      const title = suggestedName(box.value),
        name = nameInput.value.trim();
      const choose = (value: string) => {
        nameInput.value = value;
        s.draftName = value;
        s.keptFor = title;
        el.querySelector(".fg-error")?.remove();
        refreshNames();
        nameInput.focus();
      };
      if (title && title !== name) {
        if (name === s.name && s.keptFor !== title)
          hints.createDiv({
            cls: "fg-name-note",
            text: "回答的标题和原词不同。用哪个名字？",
          });
        btn(hints, "用「" + title + "」", () => choose(title)).addClass(
          "fg-adopt",
        );
        if (name === s.name && s.keptFor !== title)
          secondary(hints, "保留「" + s.name + "」", () => choose(s.name));
        else if (name === s.name)
          hints.createDiv({
            cls: "fg-name-note",
            text: "已保留原词，笔记标题也会用「" + s.name + "」。",
          });
      }
      if (name !== s.name)
        secondary(hints, "恢复「" + s.name + "」", () => choose(s.name));
      if (!name)
        hints.createDiv({ cls: "fg-name-warning", text: "请填写词条名。" });
      else if (name !== s.name)
        hints.createDiv({
          cls: "fg-name-note",
          text: "原文里仍显示「" + s.hit.label + "」。",
        });
    };
    if (nameInput)
      nameInput.oninput = () => {
        s.draftName = nameInput.value;
        s.keptFor = undefined;
        el.querySelector(".fg-error")?.remove();
        refreshNames();
      };
    refreshNames();
    box.placeholder = before.trim()
      ? "粘贴要补充的内容…"
      : "把整篇词条粘贴到这里，也可以自己写。";
    box.setAttribute("aria-label", "解释");
    box.oninput = () => {
      el.querySelector(".fg-error")?.remove();
      el.querySelector(".fg-success")?.remove();
      s.answer = box.value;
      refreshNames();
      paste.hidden = !!box.value.trim();
      preview.hidden = !paste.hidden;
    };
    const row = this.footer(el);
    btn(row, "回到问题", () => this.ask(existing));
    const paste = icon(
      btn(
        row,
        "粘贴回答",
        async () => {
          let value: string;
          try {
            value = await navigator.clipboard.readText();
          } catch {
            box.focus();
            throw Error("请点一下输入框，按 Ctrl+V 粘贴回答。");
          }
          if (box.value.trim()) return;
          if (!value.trim() || value.trim() === s.prompt?.trim())
            throw Error("还没复制回答。请先复制词条内容。");
          box.value = value;
          box.dispatchEvent(new box.ownerDocument.defaultView!.Event("input"));
          box.focus();
        },
        true,
      ),
      "clipboard",
    );
    const preview = btn(
      row,
      "预览",
      () => {
        s.answer = box.value;
        if (s.prompt?.trim() === box.value.trim())
          throw Error("你粘贴的是刚才的问题。请换成词条内容。");
        const { text, meta, heading } = readEntry(box.value, parseYaml);
        const name = nameInput?.value.trim() ?? s.name;
        if (nameInput) {
          s.draftName = nameInput.value;
          if (!name) {
            nameInput.focus();
            throw Error("请先填写词条名。");
          }
          checkName(name);
          const title = suggestedName(box.value);
          if (
            title &&
            title !== name &&
            name === s.name &&
            s.keptFor !== title
          ) {
            refreshNames();
            hints?.querySelector("button")?.focus();
            throw Error("回答的标题和原词不同，请在上方选一个，或自己改名。");
          }
        }
        const path = t
          ? t.path
          : normalizePath(folderName(this.plug.folder) + "/" + name + ".md");
        if (!t) this.checkNew(path);
        if (t && before.includes(text)) throw Error("这段话已经在笔记里了。");
        const next =
          t && before.length
            ? merged(before, text)
            : "---\n" +
              meta.join("\n") +
              "\n---\n\n# " +
              (t ? heading || s.name : name) +
              "\n\n" +
              text +
              "\n";
        this.savePreview(
          path,
          t,
          before,
          next,
          text,
          meta,
          t ? heading || s.name : name,
        );
      },
      true,
    );
    paste.hidden = !!box.value.trim();
    preview.hidden = !paste.hidden;
    if (!existing) {
      const bar = el.createDiv({ cls: "fg-bar" });
      secondary(
        bar,
        "搜索笔记",
        () => {
          this.lastSearch = nameInput?.value.trim() || s.hit.label;
          this.search();
        },
        "search",
      );
    }
    box.focus();
  }
  checkNew(path: string) {
    const fileName = path.split("/").pop()!.slice(0, -3).toLowerCase();
    if (
      this.app.vault.getAbstractFileByPath(path) ||
      this.app.vault
        .getMarkdownFiles()
        .some((f) => f.basename.toLowerCase() === fileName)
    )
      throw Error("已有同名笔记，请换个名字，或返回选择已有笔记。");
  }
  savePreview(
    path: string,
    t: TFile | undefined,
    before: string,
    next: string,
    text: string,
    meta: string[],
    heading: string,
  ) {
    const s = this.s,
      el = this.head(
        t && before.trim()
          ? "加到「" + heading + "」末尾？"
          : "保存「" + heading + "」？",
      );
    const card = el.createDiv({ cls: "fg-card fg-answer" });
    if (!before.length) {
      card.createEl("strong", { text: heading });
      for (const field of meta.slice(1)) {
        const i = field.indexOf(":");
        const labels: Record<string, string> = {
          domain: "领域",
          domains: "领域",
          aliases: "别名",
          created: "创建日期",
        };
        const val = JSON.parse(field.slice(i + 1));
        card.createEl("small", {
          text:
            labels[field.slice(0, i)] +
            "　" +
            (Array.isArray(val) ? val.join("、") : val),
        });
      }
    }
    card.createDiv({ text, cls: "fg-text" });

    el.createEl("small", { text: "保存到 " + path });
    const resolve = this.app.metadataCache.getFirstLinkpathDest(
      this.plug.dest(s.hit),
      s.path,
    );
    const change = !t && (this.plug.dest(s.hit) !== heading || !!resolve);
    if (change)
      desc(el, "保存后，你可以把原文里的「" + s.hit.label + "」连到这篇解释。");
    if (
      !t &&
      !change &&
      this.app.metadataCache.unresolvedLinks &&
      Object.values(this.app.metadataCache.unresolvedLinks).reduce(
        (n, m) => n + (m[heading] || 0),
        0,
      ) > 1
    )
      desc(
        el,
        "别处也有同名链接，保存后它们可能一起指向这里。意思不同的话，请返回改个更具体的词条名。",
      );
    const row = this.footer(el);
    btn(row, "返回修改", () => this.importText(!!t));
    btn(
      row,
      t && before.trim() ? "加到末尾" : "保存到词典",
      async () => {
        const { vault, workspace } = this.app;
        let file = t;
        if (t) {
          this.checkTarget();
          if (
            workspace
              .getLeavesOfType("markdown")
              .some(
                (l) =>
                  l.view instanceof MarkdownView &&
                  l.view.file === t &&
                  l.view.getViewData() !== before,
              )
          )
            throw Error("那篇笔记刚改过。请返回再预览一次。");
          await vault.process(t, (current) => {
            if (current !== before)
              throw Error("预览后笔记又变了。请返回再预览一次。");
            return next;
          });
        } else {
          file = await this.createNew(path, next);
        }
        if (!file) return;
        if (this.plug.pending === s) this.plug.pending = undefined;
        this.s = {
          ...s,
          target: file,
          targetPath: path,
          name: file.basename,
          answer: undefined,
          prompt: undefined,
        };
        if (change) {
          new Notice("词条已保存。");
          this.bindPreview(file, "saved");
        } else {
          this.finish("已保存。关掉这个标签页就能回到原文。");
          await workspace.getLeaf("tab").openFile(file);
        }
      },
      true,
    );
  }
  finish(label: string) {
    if (this.plug.pending === this.s) this.plug.pending = undefined;
    this.close();
    new Notice(label);
  }
}
class Prefs extends PluginSettingTab {
  constructor(
    app: App,
    private p: ConceptGlossaryHelper,
  ) {
    super(app, p);
  }
  display() {
    const el = this.containerEl;
    el.empty();
    const save = () =>
      this.p.saveData({ folder: this.p.folder, capture: this.p.capture });
    new Setting(el)
      .setName("新词条存在哪里")
      .setDesc("填一个文件夹名，比如「学习/词典」。以前的笔记会留在原处。")
      .addText((c) => {
        c.setValue(this.p.folder);
        c.inputEl.onchange = async () => {
          try {
            this.p.folder = folderName(c.getValue().trim());
            await save();
          } catch (e) {
            msg(e);
            c.setValue(this.p.folder);
          }
        };
      });
    new Setting(el)
      .setName("在阅读时点词查解释")
      .setDesc("点还没有笔记的词就能查。已有笔记的词，按住 Alt 再点。")
      .addToggle((c) =>
        c.setValue(this.p.capture).onChange(async (v) => {
          this.p.capture = v;
          await save();
        }),
      );
  }
}
