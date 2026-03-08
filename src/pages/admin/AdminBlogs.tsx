import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface BlogForm {
  title: string;
  content: string;
  excerpt: string;
  featured_image: string;
  youtube_url: string;
  is_published: boolean;
}

const emptyForm: BlogForm = { title: "", content: "", excerpt: "", featured_image: "", youtube_url: "", is_published: false };

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function AdminBlogs() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<BlogForm>(emptyForm);

  const { data: blogs } = useQuery({
    queryKey: ["admin-blogs"],
    queryFn: async () => {
      const { data } = await supabase.from("blogs").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const saveBlog = useMutation({
    mutationFn: async () => {
      const slug = slugify(form.title) + "-" + Date.now().toString(36);
      if (editId) {
        const { error } = await supabase.from("blogs").update({
          title: form.title,
          content: form.content,
          excerpt: form.excerpt || null,
          featured_image: form.featured_image || null,
          youtube_url: form.youtube_url || null,
          is_published: form.is_published,
        }).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("blogs").insert({
          title: form.title,
          slug,
          content: form.content,
          excerpt: form.excerpt || null,
          featured_image: form.featured_image || null,
          youtube_url: form.youtube_url || null,
          is_published: form.is_published,
          author_id: user!.id,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      setOpen(false);
      setForm(emptyForm);
      setEditId(null);
      toast.success(editId ? "Blog updated!" : "Blog created!");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteBlog = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blogs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Blog deleted");
    },
  });

  const handleEdit = (blog: any) => {
    setEditId(blog.id);
    setForm({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt || "",
      featured_image: blog.featured_image || "",
      youtube_url: blog.youtube_url || "",
      is_published: blog.is_published ?? false,
    });
    setOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("blog-media").upload(path, file);
    if (error) { toast.error("Upload failed"); return; }
    const { data: { publicUrl } } = supabase.storage.from("blog-media").getPublicUrl(path);
    setForm((f) => ({ ...f, featured_image: publicUrl }));
    toast.success("Image uploaded!");
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Blog Management</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditId(null); setForm(emptyForm); } }}>
          <DialogTrigger asChild>
            <Button className="gap-2 rounded-full"><Plus className="h-4 w-4" /> New Blog</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editId ? "Edit Blog" : "Create Blog"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>Excerpt</Label>
                <Input value={form.excerpt} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>Content</Label>
                <Textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={10} className="mt-1" />
              </div>
              <div>
                <Label>Featured Image</Label>
                <Input type="file" accept="image/*" onChange={handleImageUpload} className="mt-1" />
                {form.featured_image && <img src={form.featured_image} alt="" className="mt-2 h-32 rounded-lg object-cover" />}
                <Input placeholder="Or paste image URL" value={form.featured_image} onChange={(e) => setForm((f) => ({ ...f, featured_image: e.target.value }))} className="mt-2" />
              </div>
              <div>
                <Label>YouTube URL</Label>
                <Input placeholder="https://youtube.com/watch?v=..." value={form.youtube_url} onChange={(e) => setForm((f) => ({ ...f, youtube_url: e.target.value }))} className="mt-1" />
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.is_published} onCheckedChange={(v) => setForm((f) => ({ ...f, is_published: v }))} />
                <Label>Published</Label>
              </div>
              <Button onClick={() => saveBlog.mutate()} disabled={!form.title || !form.content || saveBlog.isPending} className="w-full rounded-full">
                {saveBlog.isPending ? "Saving..." : editId ? "Update Blog" : "Create Blog"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {blogs?.map((blog) => (
          <div key={blog.id} className="glass flex items-center justify-between rounded-xl p-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium truncate">{blog.title}</h3>
              <p className="text-xs text-muted-foreground">
                {blog.is_published ? "Published" : "Draft"} · {new Date(blog.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2 ml-4">
              <Button variant="ghost" size="icon" onClick={() => handleEdit(blog)}><Edit className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => { if (confirm("Delete this blog?")) deleteBlog.mutate(blog.id); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
        {(!blogs || blogs.length === 0) && (
          <p className="py-12 text-center text-muted-foreground">No blogs yet. Create your first one!</p>
        )}
      </div>
    </div>
  );
}
