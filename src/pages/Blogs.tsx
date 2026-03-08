import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BlogCard } from "@/components/BlogCard";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Search } from "lucide-react";

export default function Blogs() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(initialSearch);

  const { data: blogs, isLoading } = useQuery({
    queryKey: ["blogs", search],
    queryFn: async () => {
      let q = supabase
        .from("blogs")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (search.trim()) {
        q = q.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);
      }

      const { data } = await q;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 font-display text-4xl font-bold">Blog</h1>
          <p className="mb-8 text-muted-foreground">Explore all articles</p>

          <div className="relative mb-12 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass animate-pulse rounded-xl h-72" />
            ))}
          </div>
        ) : blogs && blogs.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog, i) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <BlogCard blog={blog} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-muted-foreground">
            No blog posts found.
          </div>
        )}
      </div>
    </div>
  );
}
