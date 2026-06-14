import { Link } from "wouter";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { Badge } from "@/components/ui/badge";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { formatCurrency } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const discount = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0] 
    : "https://placehold.co/600x800/e2e8f0/8492a6?text=No+Image";

  return (
    <Link href={`/products/${product.id}`} className="group flex flex-col space-y-3 block">
      <div className="relative overflow-hidden rounded-md bg-muted">
        <AspectRatio ratio={3/4}>
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </AspectRatio>
        {discount > 0 && (
          <Badge variant="destructive" className="absolute top-2 right-2 px-2 py-0.5 font-semibold">
            {discount}% OFF
          </Badge>
        )}
        {product.stock === 0 && (
          <Badge variant="secondary" className="absolute top-2 left-2 bg-background/80 backdrop-blur-sm">
            Out of Stock
          </Badge>
        )}
      </div>
      <div className="flex flex-col space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium leading-tight line-clamp-2">{product.name}</h3>
        </div>
        {product.category && (
          <p className="text-xs text-muted-foreground">{product.category.name}</p>
        )}
        <div className="flex items-center gap-2 pt-1">
          <span className="font-semibold">{formatCurrency(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-sm text-muted-foreground line-through">
              {formatCurrency(product.comparePrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
