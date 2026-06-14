import { Link } from "wouter";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { formatCurrency } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0] 
    : "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=600&auto=format&fit=crop";

  return (
    <Link href={`/products/${product.id}`} className="group flex flex-col space-y-4 block">
      <div className="relative overflow-hidden bg-[#f0eee4] rounded-sm">
        <AspectRatio ratio={3/4}>
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        </AspectRatio>
        {/* Subtle overlay on hover */}
        <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/5 pointer-events-none" />
        
        {product.stock === 0 && (
          <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md px-3 py-1 text-xs font-medium uppercase tracking-widest text-foreground">
            Sold Out
          </div>
        )}
      </div>
      <div className="flex flex-col space-y-1.5 px-1">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-serif text-lg leading-tight line-clamp-2 text-foreground group-hover:text-foreground/80 transition-colors">
            {product.name}
          </h3>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <span className="text-sm tracking-wide text-foreground/80">{formatCurrency(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-xs text-muted-foreground line-through tracking-wide">
              {formatCurrency(product.comparePrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
