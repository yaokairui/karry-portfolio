import { useId, useState } from "react";
import { FileCode, Play, Upload } from "lucide-react";
import type { ContentEntry } from "../../lib/server/admin-content-types";
import { messageOf, postJson, request } from "./content-client";

type DemoPackage = NonNullable<ContentEntry["demoPackage"]>;

export default function DemoSettings({
  bundle,
  setBundle,
  onBusy,
  enabled,
}: {
  bundle: DemoPackage | null | undefined;
  setBundle: (bundle: DemoPackage | null) => void;
  onBusy: (busy: boolean) => void;
  enabled: boolean;
}) {
  const id = useId();
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ id: string; url: string } | null>(
    null,
  );
  const [checking, setChecking] = useState(false);
  const [uploading, setUploading] = useState(false);
  return (
    <details className="studio-settings" open={undefined}>
      <summary>在线体验</summary>
      <div className="studio-settings-body studio-demo">
        {enabled ? (
          <>
            <p className="studio-muted">
              上传 HTML 或已构建的 ZIP。ZIP 需包含
              index.html，页面通过相对路径读取包里的资源。
            </p>
            {bundle && (
              <div className="studio-demo-file">
                <FileCode size={20} aria-hidden="true" />
                <strong>{bundle.name}</strong>
              </div>
            )}
            <div className="studio-demo-actions">
              <input
                id={id}
                className="studio-file"
                type="file"
                accept=".html,.htm,.zip"
                onChange={async (event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (!file) return;
                  const form = new FormData();
                  form.set("file", file);
                  setError("");
                  setPreview(null);
                  setUploading(true);
                  onBusy(true);
                  try {
                    const result = await request<{ package: DemoPackage }>(
                      "/admin/api/demo-upload/",
                      { method: "POST", body: form },
                    );
                    setBundle(result.package);
                  } catch (error) {
                    setError(messageOf(error));
                  } finally {
                    setUploading(false);
                    onBusy(false);
                  }
                }}
              />
              <label className="studio-btn" htmlFor={id}>
                <Upload size={16} aria-hidden="true" />
                {uploading ? "正在上传…" : bundle ? "更换文件" : "上传试玩文件"}
              </label>
              {bundle && (
                <>
                  <button
                    type="button"
                    className="studio-btn"
                    disabled={checking}
                    onClick={async () => {
                      setError("");
                      setChecking(true);
                      setPreview(null);
                      try {
                        const { url } = await request<{ url: string }>(
                          "/admin/api/demo-preview/",
                          postJson({ id: bundle.id }),
                        );
                        setPreview({ id: bundle.id, url });
                      } catch (error) {
                        setError(messageOf(error));
                      } finally {
                        setChecking(false);
                      }
                    }}
                  >
                    <Play size={16} aria-hidden="true" />
                    {checking ? "正在打开…" : "私密试玩"}
                  </button>
                  <button
                    type="button"
                    className="studio-quiet"
                    onClick={() => {
                      setBundle(null);
                      setPreview(null);
                      setError("");
                    }}
                  >
                    移除关联
                  </button>
                </>
              )}
            </div>
            {preview && preview.id === bundle?.id && (
              <div className="studio-demo-result">
                <div className="studio-demo-actions">
                  <a
                    className="studio-btn"
                    href={preview.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    在新标签打开
                  </a>
                  <button
                    type="button"
                    className="studio-quiet"
                    onClick={() => setPreview(null)}
                  >
                    关闭试玩
                  </button>
                </div>
                <iframe
                  className="studio-demo-frame"
                  title="私密试玩页面"
                  src={preview.url}
                  sandbox="allow-scripts"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </>
        ) : (
          <>
            {bundle && (
              <div className="studio-demo-file">
                <FileCode size={20} aria-hidden="true" />
                <strong>{bundle.name}</strong>
                <button
                  type="button"
                  className="studio-quiet"
                  onClick={() => setBundle(null)}
                >
                  移除关联
                </button>
              </div>
            )}
            <p className="studio-muted">
              服务器配置独立试玩域名后，即可上传和试玩。部署说明见项目 README。
            </p>
          </>
        )}
        {error && (
          <p className="studio-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </details>
  );
}
