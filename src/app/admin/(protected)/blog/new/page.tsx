import { BlogStudioEditor } from "@/components/admin/BlogStudioEditor";

export const dynamic = "force-dynamic";

export default function AdminNewBlogPostPage() {
  return <BlogStudioEditor initialPost={null} />;
}
