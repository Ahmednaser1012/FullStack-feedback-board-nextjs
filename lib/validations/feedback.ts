import { z } from "zod";

export const feedbackSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().min(1, "Description is required"),
  category: z.enum(["bug", "feature", "improvement"], {
    error: "Category is required",
  }),
  status: z.enum(["open", "in_progress", "closed"]).optional(),
  attachment_url: z.string().optional().or(z.literal("")),
});

export type FeedbackFormData = z.infer<typeof feedbackSchema>;
