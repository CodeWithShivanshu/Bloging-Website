import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";
import { format } from "date-fns";

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featured_image: string | null;
  created_at: string;
}

export function BlogCard({ blog }: { blog: Blog }) {
  return (
    <Link to={`/blog/${blog.slug}`} className="group block">
      <article className="glass overflow-hidden rounded-xl transition-all duration-300 hover:glow-border hover:-translate-y-1">
        {blog.featured_image && (
          <div className="aspect-video overflow-hidden">
            <img
              src={blog.featured_image}
              alt={blog.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </div>
        )}
        <div className="p-6">
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {format(new Date(blog.created_at), "MMM d, yyyy")}
          </div>
          <h3 className="mb-2 font-display text-lg font-semibold leading-tight group-hover:text-glow transition-colors">
            {blog.title}
          </h3>
          {blog.excerpt && (
            <p className="text-sm text-muted-foreground line-clamp-2">{blog.excerpt}</p>
          )}
        </div>
      </article>
    </Link>
  );
}
