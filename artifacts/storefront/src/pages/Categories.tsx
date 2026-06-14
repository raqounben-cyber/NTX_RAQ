import { useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

export default function Categories() {
  const { data: categories, isLoading } = useListCategories();

  return (
    <div className="container mx-auto px-6 md:px-12 py-20 md:py-32">
      <div className="max-w-3xl mx-auto text-center mb-24 animate-fade-up">
        <h1 className="text-5xl md:text-7xl font-serif font-light tracking-tight mb-8 leading-none">The Categories</h1>
        <p className="text-lg text-muted-foreground font-light leading-relaxed">
          Navigate our collections by aesthetic discipline. Each category represents a focused exploration of materials, form, and function.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-sm" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {categories?.map((category, index) => (
            <Link key={category.id} href={`/products?categoryId=${category.id}`} className="group block">
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden bg-muted mb-8">
                {category.imageUrl ? (
                  <img 
                    src={category.imageUrl} 
                    alt={category.name} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" 
                    loading="lazy"
                  />
                ) : (
                  <img 
                    src={`/images/cat_${index + 1}.jpg`} 
                    alt={category.name} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" 
                    loading="lazy" 
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                )}
                <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/10 z-10 pointer-events-none" />
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-serif tracking-tight text-foreground mb-3">{category.name}</h2>
                  {category.description && (
                    <p className="text-muted-foreground font-light max-w-sm">{category.description}</p>
                  )}
                </div>
                <div className="h-12 w-12 rounded-full border border-border flex items-center justify-center group-hover:bg-foreground group-hover:text-background group-hover:border-foreground transition-all duration-300">
                  <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
