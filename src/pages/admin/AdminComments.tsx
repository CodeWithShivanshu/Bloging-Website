import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function AdminComments() {
  const queryClient = useQueryClient();

  const { data: comments } = useQuery({
    queryKey: ["admin-comments"],
    queryFn: async () => {
      const { data } = await supabase
        .from("comments")
        .select("*, profiles(display_name), blogs(title)")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-comments"] });
      toast.success("Comment deleted");
    },
  });

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold">Comments Management</h1>
      <div className="space-y-3">
        {comments?.map((c: any) => (
          <div key={c.id} className="glass rounded-xl p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <span className="font-medium text-foreground">{c.profiles?.display_name || "User"}</span>
                  on <span className="font-medium text-foreground">{c.blogs?.title || "Unknown blog"}</span>
                </div>
                <p className="text-sm">{c.content}</p>
                <p className="mt-1 text-xs text-muted-foreground">{format(new Date(c.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { if (confirm("Delete comment?")) deleteComment.mutate(c.id); }}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
        {(!comments || comments.length === 0) && (
          <p className="py-12 text-center text-muted-foreground">No comments yet.</p>
        )}
      </div>
    </div>
  );
}
