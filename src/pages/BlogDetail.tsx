import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Heart, MessageCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import { toast } from "sonner";

function extractYouTubeId(url: string) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  return match?.[1];
}

export default function BlogDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");

  const { data: blog, isLoading } = useQuery({
    queryKey: ["blog", slug],
    queryFn: async () => {
      const { data } = await supabase.from("blogs").select("*").eq("slug", slug).single();
      return data;
    },
  });

  const { data: likes = [] } = useQuery({
    queryKey: ["likes", blog?.id],
    enabled: !!blog,
    queryFn: async () => {
      const { data } = await supabase.from("likes").select("*").eq("blog_id", blog!.id);
      return data ?? [];
    },
  });

  const { data: comments = [] } = useQuery({
    queryKey: ["comments", blog?.id],
    enabled: !!blog,
    queryFn: async () => {
      const { data } = await supabase
        .from("comments")
        .select("*, profiles(display_name, avatar_url)")
        .eq("blog_id", blog!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const isLiked = likes.some((l: any) => l.user_id === user?.id);

  const toggleLike = useMutation({
    mutationFn: async () => {
      if (!user) { toast.error("Please sign in to like"); return; }
      if (isLiked) {
        await supabase.from("likes").delete().eq("blog_id", blog!.id).eq("user_id", user.id);
      } else {
        await supabase.from("likes").insert({ blog_id: blog!.id, user_id: user.id });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["likes", blog?.id] }),
  });

  const addComment = useMutation({
    mutationFn: async () => {
      if (!user) { toast.error("Please sign in to comment"); return; }
      if (!comment.trim()) return;
      const { error } = await supabase.from("comments").insert({
        blog_id: blog!.id,
        user_id: user.id,
        content: comment.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["comments", blog?.id] });
      toast.success("Comment added!");
    },
    onError: () => toast.error("Failed to add comment"),
  });

  if (isLoading) return <div className="min-h-screen pt-24 flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!blog) return <div className="min-h-screen pt-24 flex items-center justify-center text-muted-foreground">Blog not found</div>;

  const ytId = blog.youtube_url ? extractYouTubeId(blog.youtube_url) : null;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <article className="container max-w-3xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-4 flex items-center gap-3 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {format(new Date(blog.created_at), "MMMM d, yyyy")}
          </div>
          <h1 className="mb-6 font-display text-4xl font-bold leading-tight sm:text-5xl">{blog.title}</h1>

          {blog.featured_image && (
            <img src={blog.featured_image} alt={blog.title} className="mb-8 w-full rounded-xl object-cover" />
          )}

          {ytId && (
            <div className="mb-8 aspect-video overflow-hidden rounded-xl">
              <iframe
                src={`https://www.youtube.com/embed/${ytId}`}
                title={blog.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          <div
            className="prose prose-invert max-w-none mb-12 text-foreground/90 leading-relaxed whitespace-pre-wrap"
          >
            {blog.content}
          </div>

          {/* Like & Comment */}
          <div className="border-t pt-8">
            <div className="flex items-center gap-4 mb-8">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleLike.mutate()}
                className={`gap-2 rounded-full ${isLiked ? "text-red-500" : ""}`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
                {likes.length}
              </Button>
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <MessageCircle className="h-4 w-4" />
                {comments.length} comments
              </span>
            </div>

            {user && (
              <div className="mb-8">
                <Textarea
                  placeholder="Write a comment..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="mb-3"
                />
                <Button
                  onClick={() => addComment.mutate()}
                  disabled={!comment.trim() || addComment.isPending}
                  className="rounded-full"
                  size="sm"
                >
                  Post Comment
                </Button>
              </div>
            )}

            <div className="space-y-6">
              {comments.map((c: any) => (
                <div key={c.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs bg-secondary">
                      {(c.profiles?.display_name || "U").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{c.profiles?.display_name || "User"}</span>
                      <span className="text-muted-foreground text-xs">
                        {format(new Date(c.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-foreground/80">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </article>
    </div>
  );
}
