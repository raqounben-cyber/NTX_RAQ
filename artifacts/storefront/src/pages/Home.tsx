import { Link } from "wouter";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Star } from "lucide-react";

export default function Home() {
  const { data: featuredProducts, isLoading: isLoadingProducts } = useGetFeaturedProducts({
    query: {
      queryKey: ["featured-products"],
    }
  });

  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-muted/30">
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-background/40 z-10" />
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop')" }}
        />
        <div className="container relative z-20 px-4 flex flex-col items-start max-w-4xl mx-auto text-center md:text-left md:ml-0">
          <Badge variant="outline" className="mb-4 backdrop-blur-md bg-background/50 border-primary/20 text-primary py-1 px-3">
            <Star className="w-3 h-3 mr-2 fill-primary" /> New Collection
          </Badge>
          <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tighter mb-6">
            Refined Elegance.
            <br />
            <span className="text-muted-foreground">Curated for You.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl">
            Discover a hand-selected collection of premium goods designed to elevate your everyday experience.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Button size="lg" className="h-14 px-8 text-base" asChild>
              <Link href="/products">Shop the Collection <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-base bg-background/50 backdrop-blur-md" asChild>
              <Link href="/categories">View Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-serif font-bold tracking-tight">Shop by Category</h2>
          <Button variant="ghost" asChild>
            <Link href="/categories">View All <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
        
        {isLoadingCategories ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {categories?.slice(0, 3).map((category) => (
              <Link key={category.id} href={`/products?categoryId=${category.id}`} className="group relative h-64 rounded-lg overflow-hidden block">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors z-10" />
                {category.imageUrl ? (
                  <img src={category.imageUrl} alt={category.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="absolute inset-0 bg-muted" />
                )}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <h3 className="text-2xl font-bold text-white tracking-tight">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-end md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-serif font-bold tracking-tight mb-2">Featured Pieces</h2>
            <p className="text-muted-foreground">Handpicked selections from our newest arrivals.</p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/products?featured=true">View Collection <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>

        {isLoadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-[300px] w-full rounded-md" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 gap-y-10">
            {featuredProducts?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Promotional Banner */}
      <section className="container mx-auto px-4 mt-8">
        <div className="bg-primary text-primary-foreground rounded-2xl p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center md:text-left">
            <h2 className="text-3xl md:text-4xl font-serif font-bold tracking-tight mb-4">
              Join the Luxe Insider Club
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8">
              Sign up for early access to new collections, exclusive events, and member-only pricing.
            </p>
            <Button size="lg" variant="secondary" className="w-full sm:w-auto text-primary" asChild>
              <Link href="/register">Become an Insider</Link>
            </Button>
          </div>
          <div className="hidden md:block w-1/3 aspect-square relative rounded-xl overflow-hidden bg-primary-foreground/10">
             <img src="https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=2000&auto=format&fit=crop" alt="Promo" className="object-cover w-full h-full opacity-80 mix-blend-overlay" />
          </div>
        </div>
      </section>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
