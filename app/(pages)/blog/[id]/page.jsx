import React from "react";
import Link from "next/link";
import { ChevronLeft, Calendar, Eye, Flame, UtensilsCrossed } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import BlogCard from "@/components/common/blog-card";

const blogPosts = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop",
    title: "The Art of Slow-Fermented Dough: Secrets Behind Our Crispy Crust",
    description:
      "Discover how a 48-hour cold fermentation process creates the airy, bubbly crust and digestibility that sets authentic stone-baked pizzas apart.",
    date: "15th Oct 2025",
    views: "18k Views",
    content: [
      "The foundation of every unforgettable pizza begins long before it ever enters our 450°C stone-deck oven. While many commercial pizzerias rush dough preparation with excessive yeast and quick proofing, authentic artisan pizza demands patience, precise temperature control, and time.",
      "At our kitchen, our dough undergoes a 48-hour slow cold fermentation process. During this extended resting period, natural enzymes slowly break down starches and complex proteins into simpler sugars and flavor compounds. This fermentation creates the delicate, airy cell structure known as the 'cornicione' — resulting in an outer crust that blisters to bubbly, crispy perfection while remaining light, tender, and remarkably easy to digest.",
      "Combined with authentic Italian Caputo flour, cold-pressed extra virgin olive oil, and filtered water, our dough creates the perfect canvas for our rich San Marzano tomato sauce and fresh Fior di Latte mozzarella. Experience the difference of true craftsmanship in every single slice.",
    ],
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2070&auto=format&fit=crop",
    title: "From Skewer to Flame: How We Craft Tender, Sizzling Kebabs",
    description:
      "Explore our signature marinades with crushed garlic, aromatic cumin, and flame-grilling techniques that seal in savory juices on every skewer.",
    date: "2nd Nov 2025",
    views: "24k Views",
    content: [
      "Nothing compares to the mouth-watering sizzle and enticing aroma of marinated skewers hitting an open charcoal flame. Crafting exceptional kebabs is an art form rooted in ancestral Mediterranean and Middle Eastern grilling traditions.",
      "Our secret begins with selecting prime, tender cuts of meat — whether it is succulent chicken breast, tender lamb, or seasoned beef. The meat is marinated for at least 24 hours in a bespoke blend of Greek yogurt, freshly crushed garlic, lemon juice, sumac, ground cumin, and fragrant herbs. This marinade tenderizes the protein fibers deeply while infusing authentic aroma throughout.",
      "When placed over searing charcoal embers, the exterior caramelizes instantly into a delicate, smoky char while locking all the juices firmly inside. Served piping hot alongside warm flatbreads, house-made garlic toum, and grilled vegetables, our kebabs deliver a bold feast that keeps our guests coming back.",
    ],
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2069&auto=format&fit=crop",
    title: "Pizza & Kebab Pairings: The Ultimate Feast for Gatherings",
    description:
      "Why stone-baked pizza and flame-grilled kebabs complement each other so well, and how to build the perfect platter for family dinners and weekend parties.",
    date: "20th Dec 2025",
    views: "15k Views",
    content: [
      "Across American dining hubs and neighborhood pizzerias, the pairing of handcrafted stone-baked pizza and flame-grilled kebabs has become a celebrated favorite. While pizza brings warm, comforting cheese pulls and tangy tomato goodness, kebabs deliver deep savory spice and flame-kissed protein.",
      "When planning family dinners or hosting friends for game day, combining both worlds creates the ultimate crowd-pleasing spread. A gourmet pepperoni or Margherita pizza paired with chicken shish skewers, spiced lamb doner, and crisp Mediterranean salad ensures there is something exquisite for every craving.",
      "Order your favorite combinations together through our online menu, complete with customizable sauces, extra toppings, and fast hot doorstep delivery.",
    ],
  },
];

export default async function BlogDetail({ params }) {
  const resolvedParams = await params;
  const postId = Number(resolvedParams?.id);
  const currentPost = blogPosts.find((p) => p.id === postId) || blogPosts[0];
  const relatedPosts = blogPosts.filter((p) => p.id !== currentPost.id);

  return (
    <div className="min-h-screen pt-24 pb-20 w-full font-sans bg-background text-foreground food-pattern-bg">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Back Navigation */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-cyellow mb-6 sm:mb-8 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Stories & Blog
        </Link>

        {/* Main Content Card */}
        <Card className="w-full overflow-hidden border border-border/60 rounded-3xl bg-card shadow-2xl p-0">
          {/* Hero Image */}
          <div className="w-full h-[240px] sm:h-[380px] md:h-[440px] relative overflow-hidden bg-muted/40">
            <img
              src={currentPost.image}
              alt={currentPost.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>

          <CardContent className="p-6 sm:p-10 md:p-12">
            {/* Meta Information */}
            <div className="flex flex-row justify-between items-center mb-6 text-muted-foreground text-xs sm:text-sm font-semibold border-b border-border/40 pb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyellow" />
                <span>{currentPost.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyellow" />
                <span>{currentPost.views}</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-foreground mb-8 leading-tight">
              {currentPost.title}
            </h1>

            {/* Content Body */}
            <div className="space-y-6 text-foreground/80 text-sm sm:text-base leading-relaxed">
              {currentPost.content.map((paragraph, index) => (
                <p key={index} className="leading-relaxed font-normal">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Order Call to Action Strip */}
            <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-cyellow/10 border border-cyellow/30 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-12 h-12 rounded-xl bg-cyellow text-cblack flex items-center justify-center shrink-0 shadow-pizza">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-black uppercase tracking-wide text-foreground text-base">
                    Craving Fresh Pizza & Kebabs?
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Order online now for hot doorstep delivery or pickup.
                  </p>
                </div>
              </div>
              <Link
                href="/menu"
                className="px-6 py-3 rounded-full bg-cyellow hover:bg-cyellow/90 text-cblack font-black uppercase tracking-wider text-xs shadow-pizza transition-all hover:scale-105 shrink-0"
              >
                Order Online
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Read More Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-20">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-px w-8 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-widest">
              MORE FROM OUR KITCHEN
            </span>
            <div className="h-px w-8 bg-cyellow" />
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-foreground">
            Explore More Stories
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {relatedPosts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
