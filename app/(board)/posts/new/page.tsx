import NewPostForm from "@/components/NewPostForm";

export default function NewPostPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">New Post</h1>
      <div className="bg-white border rounded-lg p-6">
        <NewPostForm />
      </div>
    </div>
  );
}
