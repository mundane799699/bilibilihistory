import { useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { HistoryItem as HistoryItemType } from "@/utils/types";
import { formatDuration, getContentUrl, getTypeTag } from "@/utils/common";
import { deleteHistoryItem } from "@/lib/api";

interface HistoryItemProps {
  item: HistoryItemType;
  onDelete?: () => void;
}

const historyDateFormatter = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// Compute watch progress display metrics when both progress and duration are valid.
function getProgressMeta(
  progress?: number | null,
  duration?: number | null
): { percent: number; label: string } | null {
  if (
    progress === undefined ||
    progress === null ||
    progress <= 0 ||
    duration === undefined ||
    duration === null ||
    duration <= 0
  ) {
    return null;
  }

  const percent = Math.min(100, Math.round((progress / duration) * 100));
  return {
    percent,
    label: `${formatDuration(progress)} / ${formatDuration(duration)} · ${percent}%`,
  };
}

export const HistoryItem: React.FC<HistoryItemProps> = ({ item, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isDeleting) return;

    try {
      setIsDeleting(true);
      await deleteHistoryItem(item.id);
      onDelete?.();
    } catch (error) {
      console.error("删除历史记录失败:", error);
      alert("删除失败，请重试");
    } finally {
      setIsDeleting(false);
    }
  };

  const contentUrl = getContentUrl(item);
  const typeTag = getTypeTag(item.business);
  const isCompleted = item.progress === -1;
  const progressMeta = isCompleted
    ? null
    : getProgressMeta(item.progress, item.duration);
  const viewDate = new Date(item.view_at * 1000);
  const hasValidViewDate = !Number.isNaN(viewDate.getTime());
  const formattedViewAt = hasValidViewDate
    ? historyDateFormatter.format(viewDate)
    : "时间未知";

  return (
    <article
      className={`group overflow-hidden rounded-xl border border-border bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift focus-within:border-primary/40 ${
        isDeleting ? "pointer-events-none opacity-60" : ""
      }`}
      aria-busy={isDeleting}
    >
      <a
        href={contentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block aspect-video overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        aria-label={`打开：${item.title || "未命名内容"}`}
      >
        <img
          src={`${item.cover}@760w_428h_1c.avif`}
          alt=""
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={(event) => {
            const image = event.currentTarget;
            if (image.dataset.fallbackApplied) {
              image.style.display = "none";
              return;
            }
            image.dataset.fallbackApplied = "true";
            image.src = item.cover;
          }}
        />

        {progressMeta && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-black/35">
            <div
              className="h-full bg-primary"
              style={{ width: `${progressMeta.percent}%` }}
            />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-end justify-between gap-2">
          {progressMeta ? (
            <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-sm">
              {progressMeta.label}
            </span>
          ) : (
            <span />
          )}
          {typeTag !== "视频" && (
            <span className="rounded-md bg-primary/90 px-2 py-0.5 text-[11px] font-medium text-primary-foreground backdrop-blur">
              {typeTag}
            </span>
          )}
        </div>

        {isCompleted && (
          <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            已看完
          </span>
        )}

        {item.is_fav === true && (
          <span className="absolute right-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            已收藏
          </span>
        )}
      </a>

      <div className="p-3.5">
        <div className="flex items-start gap-2">
          <a
            href={contentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <h3
              className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-foreground transition-colors hover:text-primary"
              title={item.title || "未命名内容"}
            >
              {item.title || "未命名内容"}
            </h3>
          </a>
          <button
            type="button"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-wait"
            onClick={handleDelete}
            disabled={isDeleting}
            title={isDeleting ? "删除中…" : "删除这条记录"}
            aria-label={isDeleting ? "正在删除历史记录" : "删除这条记录"}
          >
            {isDeleting ? (
              <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mt-2 flex min-w-0 items-center justify-between gap-3 text-xs text-muted-foreground">
          <a
            href={`https://space.bilibili.com/${item.author_mid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 truncate rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title={item.author_name || "未知 UP 主"}
          >
            {item.author_name || "未知 UP 主"}
          </a>
          <time
            className="shrink-0 whitespace-nowrap tabular-nums"
            dateTime={hasValidViewDate ? viewDate.toISOString() : undefined}
            title={
              hasValidViewDate ? viewDate.toLocaleString() : "时间信息不可用"
            }
          >
            {formattedViewAt}
          </time>
        </div>
      </div>
    </article>
  );
};