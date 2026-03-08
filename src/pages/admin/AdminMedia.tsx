import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

export default function AdminMedia() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: files } = useQuery({
    queryKey: ["admin-media"],
    queryFn: async () => {
      const { data } = await supabase.storage.from("blog-media").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
      return data ?? [];
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    setUploading(true);
    for (const file of Array.from(fileList)) {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("blog-media").upload(path, file);
      if (error) toast.error(`Failed: ${file.name}`);
    }
    setUploading(false);
    queryClient.invalidateQueries({ queryKey: ["admin-media"] });
    toast.success("Upload complete!");
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Delete this file?")) return;
    await supabase.storage.from("blog-media").remove([name]);
    queryClient.invalidateQueries({ queryKey: ["admin-media"] });
    toast.success("Deleted");
  };

  const getUrl = (name: string) => supabase.storage.from("blog-media").getPublicUrl(name).data.publicUrl;

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Media Library</h1>
        <label>
          <Button className="gap-2 rounded-full cursor-pointer" asChild>
            <span><Upload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload"}</span>
          </Button>
          <Input type="file" accept="image/*,video/*" multiple onChange={handleUpload} className="hidden" />
        </label>
      </div>
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {files?.filter((f) => f.name !== ".emptyFolderPlaceholder").map((file) => (
          <div key={file.name} className="glass group relative overflow-hidden rounded-xl">
            <img
              src={getUrl(file.name)}
              alt={file.name}
              className="aspect-square w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3">
              <div className="flex w-full items-center justify-between">
                <span className="text-xs truncate flex-1">{file.name}</span>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(file.name)} className="h-7 w-7 shrink-0">
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {(!files || files.filter((f) => f.name !== ".emptyFolderPlaceholder").length === 0) && (
        <p className="py-12 text-center text-muted-foreground">No media files yet.</p>
      )}
    </div>
  );
}
