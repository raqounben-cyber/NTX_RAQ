import { useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Categories() {
  const { data: categories, isLoading } = useListCategories();

  return (
    <div className="container mx-auto px-6 md:px-12 py-20 md:py-32 bg-[#0A0A0A] min-h-screen">
      <div className="mb-24 animate-fade-up">
        <div className="w-12 h-1 bg-accent mb-6" />
        <h1 className="text-6xl md:text-8xl font-serif font-bold uppercase tracking-tight text-white mb-8">CATEGORIES</h1>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[16/9] rounded-none bg-[#1A1A1A]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {categories?.map((category, index) => {
            const bgImages = [
              "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070",
              "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070",
              "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=2070",
              "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=2070"
            ];
            const bgImg = category.imageUrl || bgImages[index % bgImages.length];

            return (
              <Link key={category.id} href={`/products?categoryId=${category.id}`} className="group block relative aspect-[16/9] overflow-hidden bg-[#1A1A1A]">
                <img 
                  src={bgImg} 
                  alt={category.name} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" 
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/50 transition-colors duration-500 group-hover:bg-accent/80 mix-blend-multiply" />
                <div className="absolute inset-0 flex items-center justify-center p-8 z-10">
                  <h2 className="text-4xl md:text-6xl font-serif font-bold uppercase tracking-widest text-white text-center transform transition-transform duration-300 group-hover:scale-110">{category.name}</h2>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  );
}
