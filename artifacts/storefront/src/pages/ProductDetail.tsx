import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProduct, useAddCartItem, getGetCartQueryKey, getGetProductQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
      queryKey: getGetProductQueryKey(productId),
    }
  });

  const addToCart = useAddCartItem();

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to add gear to your bag.",
        variant: "destructive",
      });
      return;
    }

    addToCart.mutate({
      data: {
        productId,
        quantity,
      }
    }, {
      onSuccess: () => {
        toast({
          title: "ADDED TO BAG",
          description: `${quantity} × ${product?.name}`,
        });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: () => {
        toast({
          title: "ERROR",
          description: "Unable to add gear. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16 bg-[#0A0A0A] min-h-screen">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          <div className="space-y-6">
            <Skeleton className="aspect-[3/4] w-full rounded-none bg-[#1A1A1A]" />
          </div>
          <div className="space-y-8 py-10">
            <Skeleton className="h-6 w-32 rounded-none bg-[#1A1A1A]" />
            <Skeleton className="h-16 w-3/4 rounded-none bg-[#1A1A1A]" />
            <Skeleton className="h-10 w-1/4 rounded-none bg-[#1A1A1A]" />
            <Skeleton className="h-40 w-full rounded-none bg-[#1A1A1A]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-6 py-32 text-center flex flex-col items-center bg-[#0A0A0A] min-h-screen">
        <h1 className="text-5xl font-serif font-bold uppercase tracking-tight text-white mb-6">GEAR NOT FOUND</h1>
        <p className="text-white/50 mb-12 font-bold uppercase tracking-wider">This item is unavailable.</p>
        <Button asChild className="h-14 px-10 rounded-none bg-accent text-white text-sm tracking-widest uppercase font-bold hover:bg-accent/90"><Link href="/products">BACK TO COLLECTION</Link></Button>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 
    ? product.images 
    : ["https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=1200&auto=format&fit=crop"];

  return (
    <div className="container mx-auto px-6 md:px-12 py-12 md:py-20 animate-fade-up bg-[#0A0A0A] min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
        {/* Images */}
        <div className="flex flex-col-reverse lg:flex-row gap-6">
          {images.length > 1 && (
            <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:w-24 shrink-0 scrollbar-hide">
              {images.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-[3/4] w-20 lg:w-full shrink-0 overflow-hidden transition-all duration-300 border-2 ${selectedImage === idx ? 'border-accent opacity-100' : 'border-transparent opacity-50 hover:opacity-100'}`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
          <div className="flex-1 aspect-[3/4] relative bg-[#1A1A1A] overflow-hidden">
            <img 
              src={images[selectedImage]} 
              alt={product.name} 
              className="object-cover w-full h-full"
            />
            {product.stock === 0 && (
              <div className="absolute top-6 left-6 bg-black px-4 py-2 text-sm font-bold uppercase tracking-widest text-white border border-white/10">
                SOLD OUT
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col lg:py-10">
          <div className="mb-10">
            {product.category && (
              <Link href={`/products?categoryId=${product.category.id}`} className="inline-block text-sm font-bold tracking-widest uppercase text-white/50 hover:text-accent transition-colors mb-4">
                {product.category.name}
              </Link>
            )}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold uppercase tracking-tight text-white leading-none mb-6">{product.name}</h1>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold tracking-wider text-accent">{formatCurrency(product.price)}</span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-xl text-white/50 line-through font-bold tracking-wider">
                  {formatCurrency(product.comparePrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-white/50 text-lg leading-relaxed font-bold tracking-wide uppercase mb-12 max-w-xl">
            {product.description || "ENGINEERED FOR OPTIMAL PERFORMANCE IN ALL CONDITIONS."}
          </p>

          <Separator className="bg-white/10 mb-10" />

          <div className="space-y-12">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/50 uppercase font-bold tracking-widest">STATUS</span>
                {product.stock > 10 ? (
                  <span className="font-bold text-[#00FF00] uppercase tracking-wider bg-[#00FF00]/10 px-3 py-1">IN STOCK</span>
                ) : product.stock > 0 ? (
                  <span className="font-bold text-accent uppercase tracking-wider bg-accent/10 px-3 py-1">LIMITED</span>
                ) : (
                  <span className="font-bold text-[#FF0000] uppercase tracking-wider bg-[#FF0000]/10 px-3 py-1">SOLD OUT</span>
                )}
              </div>
              
              {product.sku && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50 uppercase font-bold tracking-widest">SKU</span>
                  <span className="font-bold text-white tracking-wider">{product.sku}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-4">
              <div className="flex items-center border border-white/20 bg-[#1A1A1A] h-16 w-full sm:w-40 shrink-0">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-full rounded-none w-12 text-white hover:bg-white/10 hover:text-white"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock === 0}
                >
                  <Minus className="h-5 w-5" strokeWidth={2} />
                </Button>
                <div className="flex-1 flex items-center justify-center font-bold text-lg text-white">
                  {quantity}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-full rounded-none w-12 text-white hover:bg-white/10 hover:text-white"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock === 0}
                >
                  <Plus className="h-5 w-5" strokeWidth={2} />
                </Button>
              </div>
              
              <Button 
                size="lg" 
                className="h-16 flex-1 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90 transition-colors" 
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addToCart.isPending}
              >
                {addToCart.isPending ? "ADDING..." : product.stock === 0 ? "SOLD OUT" : "ADD TO CART"}
              </Button>
            </div>
            
            <div className="pt-6 border-t border-white/10 text-center">
              <p className="text-white/50 uppercase font-bold tracking-widest text-xs">FREE SHIPPING ON ORDERS OVER 500 ر.س</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
