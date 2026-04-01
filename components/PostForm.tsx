"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { feedbackSchema, type FeedbackFormData } from "@/lib/validations/feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AttachmentUploader from "./AttachmentUploader";
import type { Category } from "@/types/feedback";

type Props = {
  initialData?: Partial<FeedbackFormData> & { attachment_url?: string | null };
  onSubmit: (formData: FormData) => Promise<{ error?: unknown; redirectTo?: string } | void>;
  submitLabel?: string;
  successMessage?: string;
};

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" },
  { value: "improvement", label: "Improvement" },
];

export default function PostForm({
  initialData,
  onSubmit,
  submitLabel = "Submit",
  successMessage = "Saved successfully!",
}: Props) {
  const [loading, setLoading] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState<string>(initialData?.attachment_url ?? "");
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      description: initialData?.description ?? "",
      category: initialData?.category ?? "bug",
    },
  });

  async function onFormSubmit(data: FeedbackFormData) {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("category", data.category);
      if (attachmentUrl) formData.append("attachment_url", attachmentUrl);

      const result = await onSubmit(formData);

      if (result?.error) {
        const msg = typeof result.error === "string" ? result.error : "Please check the form and try again.";
        toast.error(msg);
        setLoading(false);
        return;
      }

      if (result?.redirectTo) {
        toast.success(successMessage);
        router.push(result.redirectTo);
        return;
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="title">Title <span className="text-red-500">*</span></Label>
        <Input
          id="title"
          {...register("title")}
          placeholder="Short summary of your feedback"
          disabled={loading}
        />
        {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description <span className="text-red-500">*</span></Label>
        <textarea
          id="description"
          {...register("description")}
          placeholder="Describe in detail..."
          rows={5}
          disabled={loading}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        />
        {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
        <select
          id="category"
          {...register("category")}
          disabled={loading}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
      </div>

      <AttachmentUploader onUpload={setAttachmentUrl} existingUrl={initialData?.attachment_url} />

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
