import React from "react";
import { Calendar, Eye } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import Link from "next/link";

interface BlogPost {
  id: number;
  image: string;
  title: string;
  description: string;
  date: string;
  views: string;
}

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Card
      key={post?.id}
      className="group overflow-hidden border border-border/60 shadow-sm rounded-3xl flex flex-col h-full bg-card hover:border-cyellow/40 transition-all duration-300 hover:shadow-pizza"
    >
      {/* Card Image */}
      <div className="relative h-60 w-full overflow-hidden bg-muted/30">
        <img
          src={post?.image}
          alt={post?.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Card Content */}
      <CardContent className="flex-grow p-6 sm:p-7 flex flex-col items-start">
        <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight leading-snug mb-3 line-clamp-2 text-foreground group-hover:text-cyellow transition-colors">
          {post?.title}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed mb-6 font-normal line-clamp-3">
          {post?.description}
        </p>
        <div className="mt-auto pt-2">
          <Link href={`/blog/${post?.id}`}>
            <span className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-cyellow hover:bg-cyellow/90 text-cblack text-xs font-black uppercase tracking-wider rounded-full cursor-pointer shadow-pizza transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
              Read Story
            </span>
          </Link>
        </div>
      </CardContent>

      {/* Separator Line */}
      <div className="w-full border-t border-border/40" />

      {/* Card Footer */}
      <CardFooter className=" px-6 flex items-center justify-between text-gray-500 text-xs font-medium">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span>{post?.date}</span>
        </div>
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-gray-400" />
          <span>{post?.views}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
