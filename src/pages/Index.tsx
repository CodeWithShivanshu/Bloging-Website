import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { BlogCard } from "@/components/BlogCard";

export default function Index() {
  const { data: blogs } = useQuery({
    queryKey: ["featured-blogs"],
    queryFn: async () => {
      const { data } = await supabase
        .from("blogs")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(3);
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--glow)/0.08)_0%,_transparent_70%)]" />
        <div className="container relative z-10 px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-secondary/50 px-4 py-1.5 text-sm text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-glow" />
              @SONU-Powered Blogging Platform 
            </div>
            <h1 className="mb-6 font-display text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
              Welcome to Sonu
              <br />
              <span className="text-glow">foood Blogging</span> Platform
            </h1>
            <p className="mx-auto mb-10 max-w-xl text-lg text-muted-foreground">
              Discover insightful articles on Food, technology, and innovation. Join our community of curious minds.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/blogs">
                <Button size="lg" className="gap-2 rounded-full px-8">
                  Explore Blogs <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="outline" size="lg" className="rounded-full px-8">
                  Join Now
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      {blogs && blogs.length > 0 && (
        <section className="py-24">
          <div className="container px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="mb-2 font-display text-3xl font-bold">Featured Posts</h2>
              <p className="mb-12 text-muted-foreground">Latest insights and stories</p>
            </motion.div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog, i) => (
                <motion.div
                  key={blog.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <BlogCard blog={blog} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-24">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass glow-border rounded-2xl p-12 text-center"
          >
            <h2 className="mb-4 font-display text-3xl font-bold">Ready to start reading?</h2>
            <p className="mb-8 text-muted-foreground">Join thousands of readers exploring about Food.</p>
            <Link to="/signup">
              <Button size="lg" className="rounded-full px-8">Get Started Free</Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Food Blog. Build by Shivanashu Suraj.
        </div>
      </footer>
    </div>
  );
}
