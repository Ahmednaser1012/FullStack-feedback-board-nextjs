"use client";

import { updatePost } from "@/actions/feedback";
import PostForm from "./PostForm";
import type { Category } from "@/types/feedback";

type Props = {
  id: string;
  initialData: {
    title: string;
    description: string;
    category: Category;
    attachment_url?: string | null;
  };
};

export default function EditPostForm({ id, initialData }: Props) {
  return (
    <PostForm
      initialData={{ ...initialData, attachment_url: initialData.attachment_url ?? undefined }}
      onSubmit={(formData) => updatePost(id, formData)}
      submitLabel="Save Changes"
    />
  );
}
