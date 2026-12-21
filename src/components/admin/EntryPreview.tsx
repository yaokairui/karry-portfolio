import type { ContentEntry } from "../../lib/server/admin-content-types";

export default function EntryPreview({ entry }: { entry: ContentEntry }) {
  const query = new URLSearchParams({
    collection: entry.collection,
    locale: entry.locale,
    slug: entry.slug,
    revision: entry.revision,
  });
  return (
    <iframe
      className="studio-preview"
      title="访客页面预览"
      src={"/admin/preview/?" + query}
    />
  );
}
