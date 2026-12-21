import { useEffect, useState } from "react";
import { History } from "lucide-react";
import type { ContentSummary } from "../../lib/server/admin-content-types";
import { messageOf, request } from "./content-client";

export type HistoryList = {
  head: string | null;
  versions: {
    id: string;
    title: string;
    packageName?: string;
    createdAt: string | null;
    action: "baseline" | "publish" | "restore";
    current: boolean;
    restoredFrom?: string | null;
  }[];
};
const labels = { baseline: "原有版本", publish: "发布", restore: "回退发布" };
const time = new Intl.DateTimeFormat("zh-CN", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Shanghai",
});

export default function EntryHistory({
  entry,
  busy,
  reload,
  onRestore,
}: {
  entry: ContentSummary;
  busy: boolean;
  reload: string;
  onRestore: (version: string, head: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<HistoryList>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [preview, setPreview] = useState("");
  const query = new URLSearchParams({
    collection: entry.collection,
    locale: entry.locale,
    slug: entry.slug,
  }).toString();
  useEffect(() => {
    if (!open) return;
    let active = true;
    setData(undefined);
    setError("");
    void request<HistoryList>("/admin/api/history/?" + query)
      .then((value) => {
        if (active) setData(value);
      })
      .catch((error) => {
        if (active) setError(messageOf(error));
      });
    return () => {
      active = false;
    };
  }, [open, query, reload, retry]);
  return (
    <section className="studio-history">
      <button
        className="studio-btn"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <History size={17} aria-hidden="true" />
        版本历史
      </button>
      {open && (
        <div className="studio-history-panel">
          <div className="studio-heading">
            <h2>版本历史</h2>
            <button
              className="studio-quiet"
              type="button"
              onClick={() => setOpen(false)}
            >
              收起
            </button>
          </div>
          <p className="studio-muted">
            恢复只更新当前语言的线上内容，并保留已有的未发布草稿。
          </p>
          {error && (
            <p role="alert" className="studio-error">
              {error}{" "}
              <button
                type="button"
                className="studio-quiet"
                onClick={() => setRetry((n) => n + 1)}
              >
                重试
              </button>
            </p>
          )}
          {!data && !error && (
            <p role="status" className="studio-muted">
              正在读取版本…
            </p>
          )}
          {data &&
            (!data.versions.length ? (
              <p className="studio-muted">发布后会在这里保留版本。</p>
            ) : (
              <ul className="studio-version-list">
                {data.versions.map((version) => (
                  <li key={version.id}>
                    <div>
                      <strong>{version.title}</strong>
                      <p className="studio-muted">
                        {labels[version.action]}
                        {version.createdAt &&
                          " · " + time.format(new Date(version.createdAt))}
                        {version.current && " · 线上版本"}
                        {version.packageName && " · " + version.packageName}
                      </p>
                    </div>
                    <div className="studio-demo-actions">
                      <button
                        type="button"
                        className="studio-btn"
                        onClick={() =>
                          setPreview(preview === version.id ? "" : version.id)
                        }
                      >
                        {preview === version.id ? "关闭预览" : "预览版本"}
                      </button>
                      {!version.current && (
                        <button
                          type="button"
                          className="studio-btn"
                          disabled={busy}
                          onClick={() => {
                            if (
                              window.confirm(
                                "将恢复此版本到原链接。现有未发布草稿会保留。确定恢复？",
                              )
                            )
                              onRestore(version.id, data.head);
                          }}
                        >
                          恢复此版本
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          {preview && (
            <iframe
              className="studio-preview"
              title="历史版本预览"
              src={
                "/admin/preview/?" +
                query +
                "&version=" +
                encodeURIComponent(preview)
              }
            />
          )}
        </div>
      )}
    </section>
  );
}
