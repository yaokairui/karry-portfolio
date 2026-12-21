import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  FileText,
  Folder,
  Languages,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  isContentSlug,
  type ContentEntry,
  type ContentSummary,
} from "../../lib/server/admin-content-types";
import VisualEditor from "./VisualEditor";
import EntryFields from "./EntryFields";
import DemoSettings from "./DemoSettings";
import EntryHistory from "./EntryHistory";
import EntryPreview from "./EntryPreview";
import {
  ApiError,
  contentUrl,
  messageOf,
  newEntry,
  postJson,
  request,
  type Collection,
  type Locale,
  type Release,
} from "./content-client";
import "./content-studio.css";

const typeName = { projects: "作品", posts: "随笔" };
const language = { zh: "中文", en: "English" };
const publicSection = { projects: "work", posts: "writing" };
const other = (locale: Locale) => (locale === "zh" ? "en" : "zh");
const address = (entry: ContentSummary) =>
  "/" +
  entry.locale +
  "/" +
  publicSection[entry.collection] +
  "/" +
  entry.slug +
  "/";

function NewContent({
  collection,
  locale,
  items,
  onCreate,
  onClose,
}: {
  collection: Collection;
  locale: Locale;
  items: ContentSummary[];
  onCreate: (entry: ContentEntry) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [custom, setCustom] = useState<string | null>(null);
  const [fallback] = useState(
    () =>
      (collection === "projects" ? "project-" : "note-") +
      Date.now().toString(36),
  );
  const slug =
    custom ??
    (title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 100)
      .replace(/^-+|-+$/g, "") ||
      fallback);
  const duplicate = items.some((item) => item.slug === slug);
  const validSlug = isContentSlug(slug);
  return (
    <form
      className="studio-create"
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim() && validSlug && !duplicate)
          onCreate(newEntry(collection, locale, slug, title.trim()));
      }}
    >
      <div className="studio-heading">
        <h2>
          新建{language[locale]}
          {typeName[collection]}
        </h2>
        <button
          className="studio-icon"
          aria-label="取消新建"
          type="button"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      <div className="studio-fields">
        <label className="studio-field">
          标题
          <input
            autoFocus
            required
            maxLength={2000}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="studio-field">
          网址名称
          <input
            required
            maxLength={100}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="使用小写英文字母、数字和连字符"
            value={slug}
            onChange={(e) => setCustom(e.target.value)}
          />
        </label>
      </div>
      <p className="studio-muted">
        {duplicate
          ? "这个网址已被使用，请换一个名称。"
          : !validSlug
            ? "网址名称无效，请使用小写字母、数字和连字符，并避开系统保留名。"
            : "/" + locale + "/" + publicSection[collection] + "/" + slug + "/"}
      </p>
      <button
        className="studio-btn primary"
        disabled={!validSlug || duplicate || !title.trim()}
      >
        创建草稿
      </button>
    </form>
  );
}

type SaveState = "saved" | "dirty" | "saving" | "error";
function ContentEditor({
  initial,
  onExit,
  onSwitch,
  release,
  onRelease,
  demosEnabled,
}: {
  initial: ContentEntry;
  onExit: () => void;
  onSwitch: (entry: ContentEntry) => void;
  release: Release;
  onRelease: (job: Release) => void;
  demosEnabled: boolean;
}) {
  const [entry, setEntry] = useState(initial);
  const [saveState, setSaveState] = useState<SaveState>(
    initial.revision ? "saved" : "dirty",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [transition, setTransition] = useState(false);
  const [preview, setPreview] = useState(false);
  const current = useRef(entry);
  const generation = useRef(initial.revision ? 0 : 1);
  const persisted = useRef(0);
  const task = useRef<Promise<void> | null>(null);
  const [submittedJob, setSubmittedJob] = useState<string>();
  const refreshing =
    !!submittedJob &&
    release.id === submittedJob &&
    release.state === "published";
  const locked =
    busy || transition || release.state === "building" || refreshing;

  const patch = (values: Partial<ContentEntry>) => {
    current.current = { ...current.current, ...values };
    generation.current++;
    setEntry(current.current);
    setSaveState("dirty");
  };
  const flush = useCallback(async () => {
    if (task.current) await task.current;
    if (persisted.current === generation.current) return;
    const save = async () => {
      while (persisted.current < generation.current) {
        const version = generation.current;
        setSaveState("saving");
        const { entry: saved } = await request<{ entry: ContentEntry }>(
          "/admin/api/content/",
          postJson(current.current),
        );
        current.current = {
          ...current.current,
          ...(generation.current === version && {
            demoPackage: saved.demoPackage,
          }),
          revision: saved.revision,
          hasDraft: saved.hasDraft,
          published: saved.published,
        };
        persisted.current = version;
        setEntry(current.current);
      }
      setSaveState("saved");
      setError("");
    };
    task.current = save()
      .catch((e) => {
        setSaveState("error");
        setError(messageOf(e));
        throw e;
      })
      .finally(() => {
        task.current = null;
      });
    await task.current;
  }, []);
  useEffect(() => {
    if (saveState !== "dirty") return;
    const timer = window.setTimeout(() => {
      void flush().catch(() => {});
    }, 750);
    return () => window.clearTimeout(timer);
  }, [entry, saveState, flush]);
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (persisted.current !== generation.current || busy) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [busy]);
  useEffect(() => {
    if (!refreshing) return;
    const e = current.current;
    let alive = true;
    void request<{ entry: ContentEntry }>(
      contentUrl(e.collection, e.locale, e.slug),
    )
      .then(({ entry: latest }) => {
        if (!alive) return;
        current.current = latest;
        setEntry(latest);
        setSubmittedJob(undefined);
      })
      .catch((e) => {
        if (alive) setError(messageOf(e) + " 请返回内容库重新打开此条目。");
      });
    return () => {
      alive = false;
    };
  }, [refreshing]);

  async function act(action: () => Promise<void> | void) {
    setError("");
    setTransition(true);
    try {
      await flush();
      await action();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setTransition(false);
    }
  }
  async function translate() {
    const e = current.current;
    const locale = other(e.locale);
    try {
      const result = await request<{ entry: ContentEntry }>(
        contentUrl(e.collection, locale, e.slug),
      );
      onSwitch(result.entry);
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 404)) throw err;
      const next = newEntry(e.collection, locale, e.slug);
      onSwitch({
        ...next,
        year: e.year,
        stack: e.stack,
        cover: e.cover,
        poster: e.poster,
        website: e.website,
        demoPackage: e.demoPackage,
        repository: e.repository,
        order: e.order,
        inGallery: e.inGallery,
        publishedAt: e.publishedAt,
      });
    }
  }
  const publish = async (
    action: "publish" | "unpublish" | "restore",
    selected?: { version: string; head: string | null },
  ) => {
    const e = current.current;
    if (action === "publish" && (!e.title.trim() || !e.description.trim())) {
      throw new Error("请填写标题和摘要后再发布。");
    }
    const job = await request<Release>(
      "/admin/api/publish/",
      postJson({
        kind: "content",
        action,
        collection: e.collection,
        locale: e.locale,
        slug: e.slug,
        revision: e.revision,
        ...selected,
      }),
    );
    setSubmittedJob(job.id);
    onRelease(job);
  };
  const name = typeName[entry.collection];
  return (
    <section aria-label={name + "编辑器"}>
      <div className="studio-crumb">
        <button
          disabled={busy || transition}
          onClick={() => {
            if (saveState !== "error") void act(onExit);
            else if (
              window.confirm("草稿尚未保存。放弃本窗口的修改并返回内容库？")
            )
              onExit();
          }}
        >
          <ArrowLeft size={15} />
          内容库
        </button>
        <span>
          {name} / {language[entry.locale]}
        </span>
      </div>
      <div className="studio-editor-head">
        <div className="studio-document-title">
          <h1 title={entry.title}>{entry.title.trim() || "无标题" + name}</h1>
          <div className="studio-address">
            <span>{address(entry)}</span>
            {entry.published && (
              <a
                href={address(entry)}
                target="_blank"
                rel="noreferrer"
                aria-label="查看线上版本"
              >
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
        <div className="studio-publish-controls">
          <span className="studio-save" role="status" data-state={saveState}>
            {busy ? (
              "文件正在上传…"
            ) : saveState === "saved" ? (
              <>
                <Check size={14} />
                {entry.hasDraft
                  ? "草稿已保存"
                  : entry.published
                    ? "已上线"
                    : "已保存"}
              </>
            ) : saveState === "saving" ? (
              "正在保存…"
            ) : saveState === "error" ? (
              "草稿保存失败"
            ) : (
              "等待自动保存…"
            )}
          </span>
          <div className="studio-actions">
            <button
              className="studio-btn"
              disabled={busy || transition || refreshing}
              onClick={() => void act(() => setPreview(!preview))}
            >
              {preview ? "返回编辑" : "预览"}
            </button>
            <button
              className="studio-btn primary"
              disabled={locked}
              onClick={() => void act(() => publish("publish"))}
            >
              {release.state === "building"
                ? "发布中…"
                : entry.published
                  ? "发布修改"
                  : "发布"}
            </button>
          </div>
        </div>
      </div>
      {error && (
        <div className="studio-error" role="alert">
          {error}{" "}
          {saveState === "error" && (
            <button
              className="studio-quiet"
              onClick={() => void flush().catch(() => {})}
            >
              重试保存
            </button>
          )}
        </div>
      )}
      <div
        className={preview ? "studio-workspace is-preview" : "studio-workspace"}
      >
        {preview ? (
          <EntryPreview entry={entry} />
        ) : (
          <fieldset
            className="studio-sheet"
            disabled={locked}
            aria-label="编辑正文"
          >
            <label className="studio-field title-field">
              标题
              <input
                value={entry.title}
                onChange={(e) => patch({ title: e.target.value })}
                placeholder="输入标题"
              />
            </label>
            <label className="studio-field">
              摘要
              <textarea
                rows={2}
                value={entry.description}
                onChange={(e) => patch({ description: e.target.value })}
                placeholder="用一两句话介绍这篇内容"
              />
            </label>
            <div className="studio-field">
              <span>正文</span>
              <VisualEditor
                html={entry.bodyHtml}
                disabled={locked}
                onChange={(bodyHtml) => patch({ bodyHtml })}
                onBusy={setBusy}
              />
            </div>
          </fieldset>
        )}
        <aside className="studio-inspector" aria-label="文档设置">
          {!preview && (
            <fieldset
              className="studio-options"
              disabled={locked}
              aria-labelledby="studio-options-title"
            >
              <h2 id="studio-options-title">文档设置</h2>
              <EntryFields entry={entry} patch={patch} onBusy={setBusy} />
              {entry.collection === "projects" && (
                <DemoSettings
                  bundle={entry.demoPackage}
                  setBundle={(demoPackage) => patch({ demoPackage })}
                  enabled={demosEnabled}
                  onBusy={setBusy}
                />
              )}
            </fieldset>
          )}
          <div className="studio-document-tools">
            <button
              className="studio-quiet"
              disabled={locked}
              onClick={() => void act(translate)}
            >
              <Languages size={15} />
              {entry.locale === "zh" ? "编辑英文版" : "编辑中文版"}
            </button>
            {entry.published && (
              <button
                className="studio-quiet"
                disabled={locked}
                onClick={() => {
                  if (
                    window.confirm(
                      "撤下后访客将无法访问这个语言版本，内容仍保留在后台。确定撤下？",
                    )
                  )
                    void act(() => publish("unpublish"));
                }}
              >
                撤下
              </button>
            )}
          </div>
        </aside>
      </div>
      <EntryHistory
        entry={entry}
        busy={locked}
        reload={release.state + "-" + (release.id || "")}
        onRestore={(version, head) =>
          void act(() => publish("restore", { version, head }))
        }
      />
    </section>
  );
}

export default function ContentStudio({
  demosEnabled = false,
}: {
  demosEnabled?: boolean;
}) {
  const [collection, setCollection] = useState<Collection>("projects");
  const [locale, setLocale] = useState<Locale>("zh");
  const [entry, setEntry] = useState<ContentEntry | null>(null);
  const [items, setItems] = useState<ContentSummary[]>([]);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [release, setRelease] = useState<Release>({
    state: "idle",
    message: "",
  });
  const [pollError, setPollError] = useState("");
  // Status is shared with site settings and survives a browser refresh.
  useEffect(() => {
    let live = true;
    let timer = 0;
    const poll = async () => {
      try {
        const value = await request<Release>("/admin/api/status/");
        if (!live) return;
        setPollError("");
        setRelease(value);
        if (value.state === "building") timer = window.setTimeout(poll, 1300);
      } catch (e) {
        if (live) {
          setPollError(messageOf(e));
          timer = window.setTimeout(poll, 4500);
        }
      }
    };
    if (release.state === "building") timer = window.setTimeout(poll, 1000);
    else void poll();
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [release.state, release.id]);
  useEffect(() => {
    if (entry) return;
    let live = true;
    setLoading(true);
    setError("");
    setItems([]);
    void request<{ items: ContentSummary[] }>(contentUrl(collection, locale))
      .then((result) => {
        if (live) setItems(result.items);
      })
      .catch((e) => {
        if (live) setError(messageOf(e));
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [collection, locale, entry, reload, release.state]);
  const open = async (slug: string) => {
    setLoading(true);
    setError("");
    try {
      const { entry: next } = await request<{ entry: ContentEntry }>(
        contentUrl(collection, locale, slug),
      );
      setEntry(next);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  };
  const name = typeName[collection];
  const visible = items.filter((item) =>
    (item.title + " " + item.slug)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const Icon = collection === "projects" ? Folder : FileText;
  return (
    <div className="content-studio">
      {(pollError || release.state !== "idle") && (
        <div
          className={
            pollError || release.state === "failed"
              ? "studio-error"
              : "studio-notice"
          }
          role="status"
        >
          {pollError ? "发布状态暂时无法读取。" + pollError : release.message}
        </div>
      )}
      {entry ? (
        <ContentEditor
          key={[entry.collection, entry.locale, entry.slug].join("/")}
          initial={entry}
          release={release}
          onRelease={setRelease}
          demosEnabled={demosEnabled}
          onSwitch={setEntry}
          onExit={() => {
            setLocale(entry.locale);
            setCollection(entry.collection);
            setEntry(null);
            setCreating(false);
          }}
        />
      ) : (
        <>
          <div className="studio-library-head">
            <h1>内容库</h1>
            <button
              className="studio-btn primary"
              disabled={loading}
              onClick={() => setCreating(true)}
            >
              <Plus size={17} />
              新建{name}
            </button>
          </div>
          <div className="studio-library-controls">
            <div className="studio-tabs" role="group" aria-label="内容类型">
              {(["projects", "posts"] as const).map((type) => (
                <button
                  key={type}
                  aria-pressed={collection === type}
                  onClick={() => {
                    setCollection(type);
                    setQuery("");
                    setCreating(false);
                  }}
                >
                  {typeName[type]}
                </button>
              ))}
            </div>
            <div className="studio-filters">
              <label className="studio-search">
                <Search size={15} />
                <input
                  aria-label="搜索内容"
                  type="search"
                  placeholder={"搜索" + name}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <select
                aria-label="内容语言"
                value={locale}
                onChange={(e) => {
                  setLocale(e.target.value as Locale);
                  setQuery("");
                  setCreating(false);
                }}
              >
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
          {creating && (
            <NewContent
              collection={collection}
              locale={locale}
              items={items}
              onClose={() => setCreating(false)}
              onCreate={setEntry}
            />
          )}
          {error && (
            <div className="studio-error" role="alert">
              {error}{" "}
              <button
                className="studio-quiet"
                onClick={() => setReload((n) => n + 1)}
              >
                重试
              </button>
            </div>
          )}
          <div className="studio-list" aria-busy={loading}>
            <div className="studio-list-head">
              <span>
                {name} · {visible.length}
              </span>
              <span>发布状态</span>
            </div>
            {loading && (
              <p className="studio-empty" role="status">
                正在读取…
              </p>
            )}
            {!loading && !visible.length && !error && (
              <p className="studio-empty">
                {query
                  ? "没有匹配的内容。"
                  : "还没有" + language[locale] + name + "。"}
              </p>
            )}
            {!loading &&
              visible.map((item) => (
                <button
                  key={item.slug}
                  className="studio-entry"
                  onClick={() => void open(item.slug)}
                >
                  <span className="studio-entry-info">
                    <span className="studio-entry-icon">
                      <Icon size={18} />
                    </span>
                    <span>
                      <strong>{item.title || "无标题"}</strong>
                      <small>{item.slug}</small>
                    </span>
                  </span>
                  <span
                    className={
                      "studio-pill " +
                      (item.published && !item.hasDraft ? "live" : "draft")
                    }
                  >
                    {item.published
                      ? item.hasDraft
                        ? "有未发布修改"
                        : "已上线"
                      : "草稿"}
                  </span>
                  <ChevronRight size={16} aria-hidden />
                </button>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
