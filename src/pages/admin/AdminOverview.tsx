import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { FileText, Users, MessageSquare, Heart } from "lucide-react";
import { motion } from "framer-motion";

function StatCard({ icon: Icon, label, value, delay }: { icon: any; label: string; value: number; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass rounded-xl p-6"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-2xl font-bold font-display">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function AdminOverview() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [blogs, profiles, comments, likes] = await Promise.all([
        supabase.from("blogs").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("comments").select("id", { count: "exact", head: true }),
        supabase.from("likes").select("id", { count: "exact", head: true }),
      ]);
      return {
        blogs: blogs.count ?? 0,
        users: profiles.count ?? 0,
        comments: comments.count ?? 0,
        likes: likes.count ?? 0,
      };
    },
  });

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold">Dashboard Overview</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FileText} label="Total Blogs" value={stats?.blogs ?? 0} delay={0} />
        <StatCard icon={Users} label="Total Users" value={stats?.users ?? 0} delay={0.05} />
        <StatCard icon={MessageSquare} label="Total Comments" value={stats?.comments ?? 0} delay={0.1} />
        <StatCard icon={Heart} label="Total Likes" value={stats?.likes ?? 0} delay={0.15} />
      </div>
    </div>
  );
}
