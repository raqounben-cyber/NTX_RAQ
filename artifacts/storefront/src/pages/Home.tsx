import { Link } from "wouter";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featuredProducts, isLoading: isLoadingProducts } = useGetFeaturedProducts();
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  return (
    <div className="flex flex-col w-full overflow-hidden bg-[#0A0A0A]">
      {/* Hero Section */}
      <section className="relative h-[100vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent z-10" />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat object-cover"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2070')" }}
        />
        <div className="container relative z-20 px-6 md:px-12 flex flex-col items-center text-center animate-reveal">
          <h1 className="text-7xl md:text-8xl lg:text-9xl font-serif font-bold uppercase text-white leading-none mb-6">
            BUILT TO PERFORM
          </h1>
          <p className="text-lg md:text-xl text-white/50 mb-12 max-w-2xl font-bold uppercase tracking-widest">
            ENGINEERED FOR THOSE WHO DEMAND MORE.
          </p>
          <Button size="lg" className="h-16 px-12 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90" asChild>
            <Link href="/products">Shop Performance</Link>
          </Button>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-accent transform origin-left animate-reveal" style={{ animationDelay: '0.5s' }} />
      </section>

      {/* Performance Stats */}
      <section className="py-12 bg-[#1A1A1A] border-b border-white/10">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10 text-center">
            <div>
              <p className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">12,000+</p>
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Athletes</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">34</p>
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Countries</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">100%</p>
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Performance</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">5-Star</p>
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Rated</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-24 md:py-32 container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <div>
            <div className="w-12 h-1 bg-accent mb-6" />
            <h2 className="text-4xl md:text-6xl font-serif font-bold uppercase text-white">THE COLLECTION</h2>
          </div>
        </div>
        
        {isLoadingCategories ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[4/5] rounded-none bg-[#1A1A1A]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories?.slice(0, 3).map((category, index) => {
              const bgImages = [
                "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070",
                "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070",
                "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=2070"
              ];
              const bgImg = category.imageUrl || bgImages[index % bgImages.length];

              return (
                <Link key={category.id} href={`/products?categoryId=${category.id}`} className="group relative aspect-[4/5] overflow-hidden block bg-[#1A1A1A]">
                  <img src={bgImg} alt={category.name} className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105 group-hover:brightness-110" loading="lazy" />
                  <div className="absolute inset-0 bg-black/40 transition-colors duration-500 group-hover:bg-black/20" />
                  <div className="absolute inset-0 border-4 border-transparent group-hover:border-accent transition-colors duration-300 z-20 pointer-events-none" />
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-8">
                    <h3 className="text-3xl md:text-4xl font-serif font-bold uppercase tracking-widest text-white text-center transform transition-transform duration-500 group-hover:-translate-y-2">{category.name}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-24 md:py-32 bg-[#1A1A1A]">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
            <h2 className="text-4xl md:text-6xl font-serif font-bold uppercase text-white">FEATURED PERFORMANCE</h2>
            <Link href="/products?featured=true" className="text-sm font-bold tracking-widest uppercase text-accent hover:text-white transition-colors">
              VIEW ALL
            </Link>
          </div>

          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col space-y-4">
                  <Skeleton className="aspect-[3/4] w-full rounded-none bg-[#2A2A2A]" />
                  <Skeleton className="h-5 w-2/3 rounded-none bg-[#2A2A2A]" />
                  <Skeleton className="h-4 w-1/3 rounded-none bg-[#2A2A2A]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-32 bg-[#0A0A0A] flex items-center justify-center text-center px-6">
        <h2 className="text-4xl md:text-6xl lg:text-8xl font-serif font-bold uppercase text-white max-w-5xl leading-tight">
          "PERFORMANCE IS NOT AN OPTION."
        </h2>
      </section>
    </div>
  );
}
