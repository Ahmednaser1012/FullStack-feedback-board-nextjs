"use client";

import { createPost } from "@/actions/feedback";
import PostForm from "./PostForm";

export default function NewPostForm() {
  return <PostForm onSubmit={createPost} submitLabel="Submit Post" />;
}
