import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { postsDb } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import type { Category, PostStatus } from "@/types/feedback";
import StatusBadge from "@/components/StatusBadge";
import StatusSelector from "@/components/StatusSelector";
import DeleteButton from "@/components/DeleteButton";
import { Button } from "@/components/ui/button";

const categoryLabels: Record<Category, string> = {
  bug: "Bug",
  feature: "Feature",
  improvement: "Improvement",
};

function isImage(url: string) {
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(url.split("?")[0]);
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await postsDb.getById(id);
  if (!post) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isAuthor = user?.id === post.author_id;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <Link href="/" className="text-sm text-gray-500 hover:underline">← Back to board</Link>
      </div>

      <div className="bg-white border rounded-lg p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-bold text-gray-900">{post.title}</h1>
          <StatusBadge status={post.status as PostStatus} />
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs font-medium">
            {categoryLabels[post.category as Category]}
          </span>
          <span>·</span>
          <div className="flex items-center gap-1.5">
            {post.profiles?.avatar_url ? (
              <Image
                src={post.profiles.avatar_url}
                alt={post.profiles.username ?? ""}
                width={20}
                height={20}
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-medium text-gray-500">
                {(post.profiles?.username ?? "?").charAt(0).toUpperCase()}
              </div>
            )}
            <span>@{post.profiles?.username ?? post.profiles?.full_name ?? "Unknown"}</span>
          </div>
          <span>·</span>
          <span>
            {new Date(post.created_at).toLocaleDateString("en-US", {
              month: "long", day: "numeric", year: "numeric",
            })}
          </span>
        </div>

        <p className="text-gray-700 whitespace-pre-wrap">{post.description}</p>

        {post.attachment_url && (
          isImage(post.attachment_url) ? (
            <div className="relative w-full h-64 rounded overflow-hidden border">
              <Image
                src={post.attachment_url}
                alt="attachment"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 600px"
              />
            </div>
          ) : (
            <a
              href={post.attachment_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline"
            >
              📎 View attachment
            </a>
          )
        )}

        {isAuthor && (
          <div className="pt-4 border-t flex items-center gap-3 flex-wrap">
            <StatusSelector id={post.id} current={post.status as PostStatus} />
            <Link href={`/posts/${post.id}/edit`}>
              <Button variant="outline" size="sm">Edit</Button>
            </Link>
            <DeleteButton id={post.id} />
          </div>
        )}
      </div>
    </div>
  );
}
