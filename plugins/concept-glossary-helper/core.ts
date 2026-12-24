export type Item = {
  path: string;
  name: string;
  aliases: string[];
  domain: string;
};
export type Hit = {
  raw: string;
  term: string;
  label: string;
  start: number;
  end: number;
  context: string;
  line: number;
  table: boolean;
};
export interface Request {
  target: string;
  surface: string;
  context: string;
  extra: boolean;
}
// Future providers can implement this contract. This release only constructs local text.
export interface Provider {
  prepare(request: Request): Promise<string>;
}
export class ManualProvider implements Provider {
  async prepare({ target, context, extra }: Request) {
    const action = extra
      ? "为「" + target + "」补充这个用法，只写新增部分。"
      : "解释「" + target + "」，用符合原句含义的完整术语作标题。";
    return (
      "请调用 obsidian-concept-glossary，" +
      action +
      (context ? "\n\n" + context : "")
    );
  }
}
export function plain(s: string) {
  return s
    .replace(
      /\[\[([^\[\]\n]+)\]\]/g,
      (_, raw: string) => raw.split(/\\?\|/).pop()!,
    )
    .replace(/(\*\*|__|==|\x60)/g, "");
}
export function excerpt(s: string) {
  return plain(
    s
      .replace(
        /^\uFEFF?---\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/,
        "",
      )
      .split(/\r?\n/)
      .map((v) => v.trim())
      .find((v) => !!v && !/^(?:#|>|!\[|---|%%|<|\x60|~{3})/.test(v)) || "",
  ).slice(0, 90);
}
export function checkName(name: string) {
  if (
    !name.trim() ||
    name !== name.trim() ||
    /[\\/:*?"<>|#^[\]\u0000-\u001f]/.test(name) ||
    /^\./.test(name) ||
    /(\.|\.md)$/i.test(name) ||
    /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i.test(name) ||
    name.length > 115
  )
    throw Error("这个名字不能用作文件名。试试只写词名，比如「数据压缩」。");
}
export function folderName(s: string) {
  if (!s) throw Error("请填一个文件夹名，比如「概念词典」。");
  s.split("/").forEach(checkName);
  return s;
}
function norm(s: string) {
  return s.trim().normalize("NFKC").toLowerCase();
}
export function candidates(all: Item[], query: string, source: string) {
  const q = norm(query);
  return all
    .filter((i) => i.path !== source && !/[\[\]|#^\\]/.test(i.path))
    .map((i) => {
      const n = norm(i.name),
        a = i.aliases.map(norm);
      const rank =
        n === q
          ? 4
          : a.includes(q)
            ? 3
            : q &&
                [n, ...a].some(
                  (x) => x.includes(q) || (x.length > 1 && q.includes(x)),
                )
              ? 2
              : q && norm(i.domain).includes(q)
                ? 1
                : 0;
      return { i, rank };
    })
    .filter((x) => x.rank || !q)
    .sort((a, b) => b.rank - a.rank || a.i.path.localeCompare(b.i.path, "zh"));
}
// Read plain concept links only. In production only cached Obsidian links may be edited.
export function hits(s: string): Hit[] {
  const out: Hit[] = [];
  let offset = 0,
    line = 0,
    fence = "",
    front = false,
    archive = false,
    mine = false,
    comment = false,
    code = 0;
  for (const raw of s.split("\n")) {
    const v = raw.replace(/\r$/, ""),
      t = v.trim(),
      at = offset;
    offset += raw.length + 1;
    line++;
    if (line === 1 && t === "---") {
      front = true;
      continue;
    }
    if (front) {
      if (t === "---" || t === "...") front = false;
      continue;
    }
    if (archive) {
      if (t.startsWith(">")) continue;
      archive = false;
    }
    if (/^>\s*\[![^\]]+\].*(原文|全文留底|精译|翻译)/.test(t)) {
      archive = true;
      continue;
    }
    if (/^#{1,2}\s/.test(t)) mine = /我的启发|个人笔记|我的思考/.test(t);
    if (mine || /^    |\t/.test(v) || t.startsWith(">")) continue;
    const fm = t.match(/^(\x60{3,}|~{3,})/);
    if (fm) {
      if (!fence) fence = fm[1];
      else if (fm[1][0] === fence[0] && fm[1].length >= fence.length)
        fence = "";
      continue;
    }
    if (fence) continue;
    if (t.includes("%%") || t.includes("<!--") || t.includes("-->")) {
      for (const mark of t.match(/%%|<!--|-->/g) || [])
        comment = mark === "%%" ? !comment : mark === "<!--";
      continue;
    }
    if (comment) continue;
    for (const m of v.matchAll(/\x60+|!?\[\[([^\[\]\n]+)\]\]/g)) {
      const start = m.index!,
        r = m[0];
      if (r.charCodeAt(0) === 96) {
        if (!code) code = r.length;
        else if (code === r.length) code = 0;
        continue;
      }
      if (code || r.startsWith("!") || v[start - 1] === "\\" || /[#^]/.test(r))
        continue;
      const parts = m[1].split(/\\?\|/);
      if (parts.length > 2 || parts.some((x) => !x.trim())) continue;
      const term = parts[0].trim().split("/").pop()!.replace(/\.md$/i, "");
      const label = parts[1] || term;
      if (label.includes("\\")) continue;
      out.push({
        term,
        label,
        raw: r,
        start: at + start,
        end: at + start + r.length,
        line,
        context: (
          v.slice(Math.max(0, start - 120), start) +
          "【" +
          label +
          "】" +
          v.slice(start + r.length, start + r.length + 180)
        ).trim(),
        table: t.startsWith("|") || r.includes("\\|"),
      });
    }
  }
  return out;
}
export function link(h: Hit, path: string) {
  if (/[\[\]|#^\\\r\n]/.test(path))
    throw Error("文件名或文件夹名里有影响链接的符号。请先改名。");
  return (
    "[[" + path.replace(/\.md$/i, "") + (h.table ? "\\|" : "|") + h.label + "]]"
  );
}
export function revised(s: string, h: Hit, replacement: string) {
  if (s.slice(h.start, h.end) !== h.raw)
    throw Error("原句变了。请回到笔记，再点一次这个词。");
  return s.slice(0, h.start) + replacement + s.slice(h.end);
}
export function body(s: string) {
  const t = s.trim();
  if (!t) throw Error("先把回答粘贴到这里，也可以自己写。");
  if (/^---\s*$/.test(t.split(/\r?\n/)[0]))
    throw Error("请删掉开头的属性或以「# 」开头的大标题，保留解释就好。");
  let fence = "",
    prefix = "";
  for (const line of t.split(/\r?\n/)) {
    const m = line.match(/^([ \t>]*)(\x60{3,}|~{3,})(.*)$/);
    if (!m) {
      if (!fence && /^#\s/.test(line))
        throw Error("有多个一级标题。请只保留开头的标题。");
      if (!fence && /(?:\x60{3,}|~{3,})/.test(line))
        throw Error("代码块格式不完整，请检查后再保存。");
      continue;
    }
    const info = m[3].trim().toLowerCase();
    if (fence) {
      if (
        m[2][0] !== fence[0] ||
        m[2].length < fence.length ||
        info ||
        m[1] !== prefix
      )
        throw Error("代码块的开头和结尾没对上，请检查后再保存。");
      fence = "";
      continue;
    }
    if (
      !/^(?:mermaid|text|plaintext|json|jsonc|http|bash|shell|python|py|js|javascript|ts|typescript|csharp|cs|cpp|c|css|html|xml|java|rust|go|sql|toml|yaml|yml|math|md|markdown|sh|powershell)?$/.test(
        info,
      )
    )
      throw Error(
        "这段代码的格式暂时不支持。请删除该代码块，或把它改成普通文本。",
      );
    fence = m[2];
    prefix = m[1];
  }
  if (fence) throw Error("代码块缺少结尾，请检查是否复制完整。");
  if (
    /!\[|<\s*\/?\s*(script|img|iframe|object|embed|audio|video|source|style|svg|link)\b|(?:javascript|obsidian|data):/i.test(
      t,
    )
  )
    throw Error("回答中含有嵌入内容或特殊链接，请删掉再保存。");
  return t;
}
export function merged(before: string, after: string) {
  return before + (before.endsWith("\n") ? "\n" : "\n\n") + body(after) + "\n";
}

type Decoder = (source: string) => unknown;
function entryParts(raw: string) {
  let content = raw.trim().replace(/\r\n?/g, "\n");
  const wrapper = content.match(
    /^(\x60{3,}|~{3,})(?:markdown|md)?[ \t]*\n([\s\S]*?)\n\1$/i,
  );
  if (
    wrapper &&
    (wrapper[2].trimStart().startsWith("---\n") ||
      /^(?:\x60+|~+)(md|markdown)/i.test(content))
  )
    content = wrapper[2].trim();
  const attributes = content.match(
    /^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/,
  );
  if (attributes) content = content.slice(attributes[0].length).trim();
  const heading = content.match(/^#[ \t]+([^\n]+)(?:\n|$)/);
  return {
    attributes,
    heading: heading?.[1].trim() || "",
    content: heading ? content.slice(heading[0].length).trim() : content,
  };
}
export function suggestedName(raw: string) {
  const h = entryParts(raw).heading;
  if (!h) return "";
  const name = h
    .replace(/[ \t]+#+$/, "")
    .replace(/^\*\*(.+)\*\*$/, "$1")
    .trim();
  try {
    checkName(name);
    body(name);
    return name;
  } catch {
    return "";
  }
}
export function readEntry(raw: string, decode: Decoder) {
  const { attributes, heading, content } = entryParts(raw);
  const meta: string[] = ["type: 概念词典"];
  if (attributes) {
    let obj: any;
    try {
      obj = decode(attributes[1]);
    } catch {
      throw Error("词条开头的属性读不出来。检查一下缩进，或只粘贴正文。");
    }
    if (!obj || typeof obj !== "object" || Array.isArray(obj))
      throw Error("词条属性不完整。请检查开头的两行分隔线。");
    for (const k of ["domain", "domains", "aliases", "created"]) {
      if (!Object.prototype.hasOwnProperty.call(obj, k) || obj[k] == null)
        continue;
      let data = obj[k];
      if (data instanceof Date) data = data.toISOString().slice(0, 10);
      if (k === "aliases" && typeof data === "string") data = [data];
      const values = Array.isArray(data) ? data : [data];
      if (!values.every((v: any) => typeof v === "string" && !/[\r\n]/.test(v)))
        throw Error("请检查 " + k + "，这里需要填文字或词语列表。");
      meta.push(k + ": " + JSON.stringify(data));
    }
  }
  if (heading) body(heading);
  return { text: body(content), meta, heading };
}
