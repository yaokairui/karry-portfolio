import { useId, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { ContentEntry } from "../../lib/server/admin-content-types";
import { messageOf, uploadImage } from "./content-client";

const captures = import.meta.glob<string>(
  "../../assets/project-captures/*.webp",
  { eager: true, import: "default", query: "?url" },
);
const posters = import.meta.glob<string>(
  "../../assets/work-gallery/poster-*.webp",
  { eager: true, import: "default", query: "?url" },
);
export function imageSource(file: string) {
  return file.startsWith("/")
    ? file
    : captures["../../assets/project-captures/" + file];
}

function Upload({
  label,
  onUpload,
  onBusy,
}: {
  label: string;
  onUpload: (url: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [error, setError] = useState("");
  const id = useId();
  return (
    <span className="studio-upload">
      <input
        type="file"
        id={id}
        className="studio-file"
        accept="image/jpeg,image/png,image/webp"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setError("");
          onBusy(true);
          try {
            onUpload(await uploadImage(file));
          } catch (e) {
            setError(messageOf(e));
          } finally {
            onBusy(false);
          }
        }}
      />
      <label className="studio-btn" htmlFor={id}>
        <ImagePlus size={15} aria-hidden />
        {label}
      </label>
      {error && <span role="alert">{error}</span>}
    </span>
  );
}

function TagInput({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <label className="studio-field">
      {label}
      <input
        placeholder="用逗号分隔"
        value={text ?? values.join("，")}
        onBlur={() => setText(null)}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split(/[,，、]/)
              .map((tag) => tag.trim())
              .filter(Boolean),
          );
        }}
      />
    </label>
  );
}

export default function EntryFields({
  entry,
  patch,
  onBusy,
}: {
  entry: ContentEntry;
  patch: (changes: Partial<ContentEntry>) => void;
  onBusy: (busy: boolean) => void;
}) {
  const project = entry.collection === "projects";
  const cover = entry.cover;
  const poster =
    entry.poster ||
    posters["../../assets/work-gallery/poster-" + entry.slug + ".webp"];
  return (
    <>
      <details className="studio-settings" open={undefined}>
        <summary>{project ? "项目信息" : "随笔设置"}</summary>
        <div className="studio-fields">
          <label className="studio-field">
            分类
            <input
              value={entry.category}
              onChange={(e) => patch({ category: e.target.value })}
            />
          </label>
          <TagInput
            label="标签"
            values={entry.tags}
            onChange={(tags) => patch({ tags })}
          />
          {project ? (
            <>
              <TagInput
                label="技术栈"
                values={entry.stack}
                onChange={(stack) => patch({ stack })}
              />
              <label className="studio-field">
                项目状态
                <input
                  value={entry.status}
                  onChange={(e) => patch({ status: e.target.value })}
                />
              </label>
              <label className="studio-field">
                项目年份
                <input
                  type="number"
                  min="1900"
                  max="9999"
                  value={entry.year ?? ""}
                  onChange={(e) =>
                    patch({
                      year: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                />
              </label>
              <label className="studio-field">
                演示地址
                <input
                  type="url"
                  placeholder="https://"
                  value={entry.website}
                  onChange={(e) => patch({ website: e.target.value })}
                />
              </label>
              <label className="studio-field">
                代码仓库
                <input
                  type="url"
                  placeholder="https://"
                  value={entry.repository}
                  onChange={(e) => patch({ repository: e.target.value })}
                />
              </label>
            </>
          ) : (
            <label className="studio-field">
              发表日期
              <input
                type="date"
                value={entry.publishedAt}
                onChange={(e) => patch({ publishedAt: e.target.value })}
              />
            </label>
          )}
          <label className="studio-check">
            <input
              type="checkbox"
              checked={entry.featured}
              onChange={(e) => patch({ featured: e.target.checked })}
            />
            标为精选
          </label>
        </div>
      </details>
      {project && (
        <>
          <details className="studio-settings">
            <summary>封面与截图</summary>
            <div className="studio-settings-body">
              <div className="studio-media-bar">
                <strong>项目封面</strong>
                <Upload
                  label={cover ? "更换封面" : "上传封面"}
                  onUpload={(url) => patch({ cover: url })}
                  onBusy={onBusy}
                />
              </div>
              {cover && (
                <div className="studio-media-row">
                  <img src={cover} alt="当前封面" />
                  <label className="studio-field">
                    封面描述
                    <input
                      value={entry.coverAlt}
                      onChange={(e) => patch({ coverAlt: e.target.value })}
                    />
                  </label>
                  <button
                    className="studio-btn"
                    onClick={() => patch({ cover: "", coverAlt: "" })}
                  >
                    移除封面
                  </button>
                </div>
              )}
              <div className="studio-media-bar">
                <strong>项目截图</strong>
                <Upload
                  label="添加截图"
                  onUpload={(file) =>
                    patch({
                      screenshots: [
                        ...entry.screenshots,
                        { file, alt: "", caption: "" },
                      ],
                    })
                  }
                  onBusy={onBusy}
                />
              </div>
              {entry.screenshots.map((shot, index) => (
                <div className="studio-media-row" key={shot.file + index}>
                  <img
                    src={imageSource(shot.file)}
                    alt={shot.alt || "项目截图"}
                  />
                  <div>
                    {(["alt", "caption"] as const).map((key) => (
                      <label className="studio-field" key={key}>
                        {key === "alt" ? "图片描述" : "图注"}
                        <input
                          value={shot[key]}
                          onChange={(e) =>
                            patch({
                              screenshots: entry.screenshots.map((item, i) =>
                                i === index
                                  ? { ...item, [key]: e.target.value }
                                  : item,
                              ),
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <button
                    className="studio-icon"
                    aria-label={"移除第 " + (index + 1) + " 张截图"}
                    onClick={() =>
                      patch({
                        screenshots: entry.screenshots.filter(
                          (_, i) => i !== index,
                        ),
                      })
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </details>
          <details className="studio-settings">
            <summary>作品展厅</summary>
            <div className="studio-settings-body">
              <label className="studio-check">
                <input
                  type="checkbox"
                  checked={entry.inGallery}
                  onChange={(e) => patch({ inGallery: e.target.checked })}
                />
                加入顶部展厅
              </label>
              {entry.inGallery && (
                <>
                  <label className="studio-field">
                    展示顺序（数字越小越靠前）
                    <input
                      type="number"
                      min="1"
                      value={entry.order ?? ""}
                      onChange={(e) =>
                        patch({
                          order: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                    />
                  </label>
                  <div className="studio-media-bar">
                    <strong>展厅海报</strong>
                    <Upload
                      label={poster ? "更换海报" : "上传海报"}
                      onUpload={(url) => patch({ poster: url })}
                      onBusy={onBusy}
                    />
                  </div>
                  {poster && (
                    <img
                      className="studio-poster"
                      src={poster}
                      alt="展厅海报"
                    />
                  )}
                </>
              )}
            </div>
          </details>
        </>
      )}
    </>
  );
}
