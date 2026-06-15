import { Link } from "wouter";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCurrency } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0] 
    : "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=600&auto=format&fit=crop";

  return (
    <Link href={`/products/${product.id}`} className="group flex flex-col space-y-4 block bg-[#1A1A1A] transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black pb-4">
      <div className="relative overflow-hidden aspect-[3/4] bg-[#0A0A0A]">
        <img 
          src={imageUrl} 
          alt={product.name} 
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.08]"
          loading="lazy"
        />
        
        {/* Hover overlay with button */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          {product.stock > 0 && (
            <div className="bg-accent text-white font-bold uppercase tracking-widest text-xs py-3 px-6 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
              Add To Cart
            </div>
          )}
        </div>
        
        {product.stock === 0 && (
          <div className="absolute top-4 left-4 bg-black px-3 py-1 text-xs font-bold uppercase tracking-widest text-white border border-white/10">
            SOLD OUT
          </div>
        )}

        {product.featured && product.stock > 0 && (
          <div className="absolute top-4 left-4 bg-accent px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
            FEATURED
          </div>
        )}
      </div>
      <div className="flex flex-col space-y-2 px-4">
        <h3 className="text-white text-[15px] font-medium uppercase tracking-wide line-clamp-2">
          {product.name}
        </h3>
        <div className="flex items-center gap-3">
          <span className="font-bold text-accent tracking-wider">{formatCurrency(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-xs text-white/50 line-through font-bold tracking-wider">
              {formatCurrency(product.comparePrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
