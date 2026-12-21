import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link,
  ImagePlus,
  Pilcrow,
} from "lucide-react";
import { messageOf, uploadImage } from "./content-client";

const tools = [
  ["正文段落", Pilcrow, "formatBlock", "p"],
  ["二级标题", Heading2, "formatBlock", "h2"],
  ["三级标题", Heading3, "formatBlock", "h3"],
  ["粗体", Bold, "bold", ""],
  ["斜体", Italic, "italic", ""],
  ["引用", Quote, "formatBlock", "blockquote"],
  ["无序列表", List, "insertUnorderedList", ""],
  ["有序列表", ListOrdered, "insertOrderedList", ""],
] as const;

/** Copy supported formatting without importing styles, embeds or event handlers. */
function cleanPaste(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const allowed = new Set(
    "P DIV BR STRONG B EM I H2 H3 H4 BLOCKQUOTE UL OL LI PRE CODE A TABLE THEAD TBODY TR TH TD HR".split(
      " ",
    ),
  );
  for (const el of Array.from(template.content.querySelectorAll("*"))) {
    if (
      [
        "STYLE",
        "SCRIPT",
        "IFRAME",
        "OBJECT",
        "TEMPLATE",
        "SVG",
        "MATH",
      ].includes(el.tagName)
    ) {
      el.remove();
      continue;
    }
    if (!allowed.has(el.tagName)) {
      el.replaceWith(...el.childNodes);
      continue;
    }
    const href = el.getAttribute("href") ?? "";
    for (const attr of Array.from(el.attributes)) el.removeAttribute(attr.name);
    if (el.tagName === "A" && /^https?:\/\//i.test(href))
      el.setAttribute("href", href);
  }
  return template.innerHTML;
}

interface Props {
  html: string;
  disabled: boolean;
  onChange: (html: string) => void;
  onBusy: (busy: boolean) => void;
}

export default function VisualEditor({
  html,
  disabled,
  onChange,
  onBusy,
}: Props) {
  const area = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const selection = useRef<Range | null>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  // The browser owns the selection and undo history while typing.
  useEffect(() => {
    if (area.current && area.current.innerHTML !== html)
      area.current.innerHTML = html;
  }, [html]);
  useEffect(() => {
    if (link === "") linkInput.current?.focus();
  }, [link]);

  function keepSelection() {
    const selected = window.getSelection();
    if (selected?.rangeCount && area.current?.contains(selected.anchorNode)) {
      selection.current = selected.getRangeAt(0).cloneRange();
    }
  }
  function restoreSelection() {
    const node = area.current;
    if (!node) return;
    const range = selection.current;
    node.focus();
    const selected = window.getSelection();
    if (!selected) return;
    if (range && node.contains(range.commonAncestorContainer)) {
      selected.removeAllRanges();
      selected.addRange(range);
    } else if (!node.contains(selected.anchorNode)) {
      selected.selectAllChildren(node);
      selected.collapseToEnd();
    }
  }
  function command(name: string, value?: string) {
    restoreSelection();
    document.execCommand(name, false, value);
    keepSelection();
    onChange(area.current?.innerHTML ?? "");
  }
  async function insertImage(file: File) {
    if (disabled || busy) return;
    setBusy(true);
    onBusy(true);
    setNotice("图片正在上传…");
    try {
      const url = await uploadImage(file);
      const img = document.createElement("img");
      img.src = url;
      img.alt = file.name.replace(/\.[^.]+$/, "");
      flushSync(() => {
        setBusy(false);
        onBusy(false);
      });
      command("insertHTML", img.outerHTML + "<p><br></p>");
      setNotice("");
    } catch (error) {
      setNotice(messageOf(error));
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }
  function insertLink() {
    if (!link) return;
    try {
      const url = new URL(link);
      if (!["https:", "http:"].includes(url.protocol)) throw Error();
      restoreSelection();
      if (window.getSelection()?.isCollapsed) {
        const a = document.createElement("a");
        a.href = url.href;
        a.textContent = link;
        command("insertHTML", a.outerHTML);
      } else {
        command("createLink", url.href);
      }
      setLink(null);
      setNotice("");
    } catch {
      setNotice("请输入以 https:// 或 http:// 开头的完整网址。");
    }
  }
  return (
    <div className="studio-rich">
      <div className="studio-toolbar" role="group" aria-label="正文格式">
        {tools.map(([label, Icon, name, value]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => command(name, value)}
          >
            <Icon size={17} aria-hidden />
          </button>
        ))}
        <button
          type="button"
          aria-label="插入链接"
          title="插入链接"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            keepSelection();
            setLink("");
          }}
        >
          <Link size={17} />
        </button>
        <button
          type="button"
          disabled={busy}
          aria-label="上传正文图片"
          title="上传正文图片"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            keepSelection();
            fileInput.current?.click();
          }}
        >
          <ImagePlus size={17} />
        </button>
        <input
          hidden
          type="file"
          ref={fileInput}
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void insertImage(file);
          }}
        />
      </div>
      {link !== null && (
        <div className="studio-linkbar">
          <input
            ref={linkInput}
            type="url"
            value={link}
            aria-label="链接地址"
            placeholder="https://"
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") insertLink();
              if (e.key === "Escape") setLink(null);
            }}
          />
          <button type="button" onClick={insertLink}>
            插入
          </button>
          <button
            type="button"
            onClick={() => {
              setLink(null);
              restoreSelection();
            }}
          >
            取消
          </button>
        </div>
      )}
      {notice && (
        <p className="studio-notice" role="status">
          {notice}
        </p>
      )}
      <div
        ref={area}
        role="textbox"
        aria-label="正文"
        aria-multiline="true"
        contentEditable={!disabled}
        suppressContentEditableWarning
        className="studio-prose studio-editable"
        data-placeholder="从这里开始写作…"
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        onMouseUp={keepSelection}
        onKeyUp={keepSelection}
        onBlur={keepSelection}
        onDrop={(e) => {
          e.preventDefault();
          keepSelection();
          const file = e.dataTransfer.files[0];
          if (file?.type.startsWith("image/")) void insertImage(file);
        }}
        onPaste={(e) => {
          e.preventDefault();
          if (disabled) return;
          keepSelection();
          const file = Array.from(e.clipboardData.items)
            .find((item) => item.type.startsWith("image/"))
            ?.getAsFile();
          if (file) {
            void insertImage(file);
            return;
          }
          const rich = e.clipboardData.getData("text/html");
          if (rich) command("insertHTML", cleanPaste(rich));
          else command("insertText", e.clipboardData.getData("text/plain"));
        }}
      />
    </div>
  );
}
