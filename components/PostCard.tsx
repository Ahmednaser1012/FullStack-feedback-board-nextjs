import Link from "next/link";
import Image from "next/image";
import type { Category, PostStatus } from "@/types/feedback";
import StatusBadge from "./StatusBadge";

const categoryLabels: Record<Category, string> = {
  bug: "Bug",
  feature: "Feature",
  improvement: "Improvement",
};

const categoryStyles: Record<Category, string> = {
  bug: "bg-red-50 text-red-600 border border-red-200",
  feature: "bg-purple-50 text-purple-600 border border-purple-200",
  improvement: "bg-green-50 text-green-600 border border-green-200",
};

type PostCardProps = {
  id: string;
  title: string;
  category: Category;
  status: PostStatus;
  authorName: string;
  authorAvatar?: string | null;
  createdAt: string;
  attachmentUrl?: string | null;
};

function isImage(url: string) {
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(url.split("?")[0]);
}

export default function PostCard({
  id, title, category, status, authorName, authorAvatar, createdAt, attachmentUrl,
}: PostCardProps) {
  return (
    <Link href={`/posts/${id}`}>
      <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer group">
        {/* Top row: title + status */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-semibold text-gray-900 text-base leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
            {title}
          </h2>
          <div className="shrink-0">
            <StatusBadge status={status} />
          </div>
        </div>

        {/* Image preview */}
        {attachmentUrl && isImage(attachmentUrl) && (
          <div className="mt-4 relative w-full h-44 rounded-lg overflow-hidden bg-gray-100">
            <Image
              src={attachmentUrl}
              alt="attachment"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 600px"
            />
          </div>
        )}

        {/* Bottom row: category + author + date */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryStyles[category]}`}>
            {categoryLabels[category]}
          </span>

          <span className="text-gray-300">·</span>

          <div className="flex items-center gap-1.5">
            {authorAvatar ? (
              <Image
                src={authorAvatar}
                alt={authorName}
                width={18}
                height={18}
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-[18px] h-[18px] rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-[9px] text-white font-bold">
                {authorName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xs text-gray-500">@{authorName}</span>
          </div>

          <span className="text-gray-300">·</span>

          <span className="text-xs text-gray-400">
            {new Date(createdAt).toLocaleDateString("en-US", {
              month: "short", day: "numeric", year: "numeric",
            })}
          </span>
        </div>
      </div>
    </Link>
  );
}
