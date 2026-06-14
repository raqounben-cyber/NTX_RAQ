import { Link } from "wouter";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, ArrowDownRight } from "lucide-react";

export default function Home() {
  const { data: featuredProducts, isLoading: isLoadingProducts } = useGetFeaturedProducts();

  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] flex items-end pb-20 justify-center overflow-hidden bg-[#e6e2da]">
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/20 z-10" />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat object-cover"
          style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
        />
        <div className="container relative z-20 px-6 md:px-12 flex flex-col items-center text-center max-w-5xl mx-auto animate-fade-up">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-light tracking-tight text-balance leading-none mb-8">
            The Art of<br />Understated Luxury
          </h1>
          <p className="text-lg md:text-xl text-foreground/70 mb-12 max-w-2xl font-light tracking-wide">
            A curated collection of exceptional pieces, designed for those who appreciate the quiet power of exceptional craftsmanship.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
            <Button size="lg" className="h-14 px-10 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90" asChild>
              <Link href="/products">Explore Collection</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-24 md:py-32 bg-background border-b border-border/50">
        <div className="container mx-auto px-6 md:px-12 max-w-4xl text-center">
          <p className="font-serif text-2xl md:text-4xl leading-snug md:leading-snug text-foreground/90 text-balance animate-fade-up">
            "True luxury whispers. It does not shout. It is found in the weight of the material, the precision of the stitch, and the intentionality of the space around it."
          </p>
          <div className="mt-12 text-xs font-semibold tracking-widest uppercase text-muted-foreground flex items-center justify-center gap-4">
            <span className="w-12 h-[1px] bg-border"></span>
            LUXE ATELIER
            <span className="w-12 h-[1px] bg-border"></span>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 md:py-32 container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">Curated Selection</h2>
            <h3 className="text-4xl md:text-5xl font-serif tracking-tight">The Essentials</h3>
          </div>
          <Link href="/products?featured=true" className="group flex items-center gap-2 text-sm font-semibold tracking-widest uppercase border-b border-foreground pb-1 hover:text-muted-foreground hover:border-muted-foreground transition-colors">
            View All <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {isLoadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-16">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col space-y-4">
                <Skeleton className="aspect-[3/4] w-full rounded-sm" />
                <Skeleton className="h-5 w-2/3 rounded-sm" />
                <Skeleton className="h-4 w-1/3 rounded-sm" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-16">
            {featuredProducts?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Categories Showcase */}
      <section className="py-24 md:py-32 bg-[#faf9f5]">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col items-center text-center mb-16 md:mb-24">
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight mb-6">Objects of Desire</h2>
            <p className="text-muted-foreground max-w-lg">Discover our meticulously categorized collections, each representing the pinnacle of its respective craft.</p>
          </div>
          
          {isLoadingCategories ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="aspect-[4/5] rounded-sm" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {categories?.slice(0, 3).map((category, index) => (
                <Link key={category.id} href={`/products?categoryId=${category.id}`} className="group relative aspect-[4/5] overflow-hidden block bg-muted rounded-sm">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt={category.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" loading="lazy" />
                  ) : (
                    <img src={`/images/cat_${index + 1}.jpg`} alt={category.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  )}
                  <div className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/30 z-10" />
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-8">
                    <div className="bg-background/90 backdrop-blur-md px-8 py-4 rounded-sm transform transition-transform duration-500 group-hover:-translate-y-2 flex flex-col items-center">
                      <h3 className="text-xl font-serif tracking-wide text-foreground">{category.name}</h3>
                      <span className="mt-2 text-xs font-semibold tracking-widest uppercase text-muted-foreground flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        Explore <ArrowDownRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-16 flex justify-center">
            <Button variant="outline" size="lg" className="h-14 px-10 text-xs tracking-widest uppercase font-semibold rounded-sm border-border hover:bg-secondary" asChild>
              <Link href="/categories">View All Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="py-24 md:py-32 container mx-auto px-6 md:px-12">
        <div className="bg-foreground text-background rounded-sm p-10 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12 relative overflow-hidden">
          {/* Abstract geometric element */}
          <div className="absolute -right-20 -top-20 w-96 h-96 bg-background/5 rounded-full blur-3xl"></div>
          
          <div className="max-w-2xl text-center md:text-left relative z-10">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-background/60 mb-6">
              The Luxe Insider
            </h2>
            <h3 className="text-3xl md:text-5xl font-serif tracking-tight mb-6 leading-tight">
              An Invitation to the Extraordinary
            </h3>
            <p className="text-background/70 text-lg mb-10 font-light max-w-xl">
              Join our private circle for early access to limited editions, bespoke styling consultations, and unhurried private viewings.
            </p>
            <Button size="lg" className="h-14 px-10 text-xs tracking-widest uppercase font-semibold rounded-sm bg-background text-foreground hover:bg-background/90" asChild>
              <Link href="/register">Request Access</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
