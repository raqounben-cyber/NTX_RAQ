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
        description: "Please sign in to add pieces to your collection.",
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
          title: "Added to Bag",
          description: `${quantity} × ${product?.name} has been added.`,
        });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Unable to add piece to bag. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          <div className="space-y-6">
            <Skeleton className="aspect-[3/4] w-full rounded-sm" />
          </div>
          <div className="space-y-8 py-10">
            <Skeleton className="h-6 w-32 rounded-sm" />
            <Skeleton className="h-12 w-3/4 rounded-sm" />
            <Skeleton className="h-8 w-1/4 rounded-sm" />
            <Skeleton className="h-32 w-full rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-6 py-32 text-center flex flex-col items-center">
        <h1 className="text-4xl font-serif tracking-tight mb-6">Piece Not Found</h1>
        <p className="text-muted-foreground mb-12 max-w-md font-light">This piece is no longer available in our collection or the link is incorrect.</p>
        <Button asChild className="h-12 px-8 rounded-sm text-xs tracking-widest uppercase"><Link href="/products">Return to Collection</Link></Button>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 
    ? product.images 
    : ["https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=1200&auto=format&fit=crop"];

  return (
    <div className="container mx-auto px-6 md:px-12 py-12 md:py-20 animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
        {/* Images */}
        <div className="flex flex-col-reverse lg:flex-row gap-6">
          {images.length > 1 && (
            <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:w-24 shrink-0 scrollbar-hide">
              {images.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-[3/4] w-20 lg:w-full shrink-0 rounded-sm overflow-hidden transition-all duration-300 ${selectedImage === idx ? 'opacity-100 ring-1 ring-foreground ring-offset-2' : 'opacity-50 hover:opacity-100'}`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
          <div className="flex-1 aspect-[3/4] relative bg-[#f0eee4] rounded-sm overflow-hidden">
            <img 
              src={images[selectedImage]} 
              alt={product.name} 
              className="object-cover w-full h-full"
            />
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col lg:py-10">
          <div className="mb-10">
            {product.category && (
              <Link href={`/products?categoryId=${product.category.id}`} className="inline-block text-xs font-semibold tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors mb-6">
                {product.category.name}
              </Link>
            )}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif tracking-tight leading-none mb-6">{product.name}</h1>
            <div className="flex items-center gap-4">
              <span className="text-2xl tracking-wide">{formatCurrency(product.price)}</span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-lg text-muted-foreground line-through tracking-wide">
                  {formatCurrency(product.comparePrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-foreground/80 text-lg leading-relaxed font-light mb-12 max-w-xl">
            {product.description || "A masterfully crafted piece designed for the discerning individual."}
          </p>

          <Separator className="bg-border/50 mb-10" />

          <div className="space-y-12">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs font-semibold">Availability</span>
                {product.stock > 0 ? (
                  <span className="font-medium text-foreground">In Studio</span>
                ) : (
                  <span className="font-medium text-destructive">Sold Out</span>
                )}
              </div>
              
              {product.sku && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground uppercase tracking-widest text-xs font-semibold">Reference</span>
                  <span className="font-mono text-muted-foreground">{product.sku}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-4">
              <div className="flex items-center border border-border rounded-sm h-14 w-full sm:w-36 shrink-0">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-full rounded-none rounded-l-sm hover:bg-transparent hover:opacity-70"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock === 0}
                >
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                </Button>
                <div className="flex-1 flex items-center justify-center font-mono text-sm">
                  {quantity}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-full rounded-none rounded-r-sm hover:bg-transparent hover:opacity-70"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock === 0}
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </div>
              
              <Button 
                size="lg" 
                className="h-14 flex-1 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90 transition-all" 
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addToCart.isPending}
              >
                {addToCart.isPending ? "Adding..." : product.stock === 0 ? "Unavailable" : "Add to Bag"}
              </Button>
            </div>
            
            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm font-light text-muted-foreground">
              <div className="border border-border/50 p-6 rounded-sm">
                <h4 className="text-foreground font-medium mb-2 uppercase tracking-widest text-xs">Complimentary Shipping</h4>
                <p>On all domestic orders via priority courier.</p>
              </div>
              <div className="border border-border/50 p-6 rounded-sm">
                <h4 className="text-foreground font-medium mb-2 uppercase tracking-widest text-xs">Bespoke Returns</h4>
                <p>Enjoy a 14-day window for graceful returns.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
