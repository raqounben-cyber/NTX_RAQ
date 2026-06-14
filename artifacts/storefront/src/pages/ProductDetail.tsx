import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProduct, useAddCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ShoppingBag, ChevronRight, Check, Minus, Plus } from "lucide-react";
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
    }
  });

  const addToCart = useAddCartItem();

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to add items to your cart.",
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
          title: "Added to cart",
          description: `${quantity}x ${product?.name} added to your cart.`,
          action: (
            <Button variant="outline" size="sm" asChild>
              <Link href="/cart">View Cart</Link>
            </Button>
          ),
        });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to add item to cart. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Skeleton className="h-4 w-16" /> <ChevronRight className="h-4 w-4" />
          <Skeleton className="h-4 w-24" /> <ChevronRight className="h-4 w-4" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="flex gap-4">
              <Skeleton className="h-24 w-24 rounded-md" />
              <Skeleton className="h-24 w-24 rounded-md" />
            </div>
          </div>
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
        <p className="text-muted-foreground mb-8">The product you're looking for doesn't exist or has been removed.</p>
        <Button asChild><Link href="/products">Back to Products</Link></Button>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 
    ? product.images 
    : ["https://placehold.co/800x1000/e2e8f0/8492a6?text=No+Image"];

  const discount = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/products" className="hover:text-foreground">Products</Link>
        {product.category && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/products?categoryId=${product.category.id}`} className="hover:text-foreground">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square relative overflow-hidden rounded-xl bg-muted border">
            <img 
              src={images[selectedImage]} 
              alt={product.name} 
              className="object-cover w-full h-full"
            />
            {discount > 0 && (
              <Badge variant="destructive" className="absolute top-4 right-4 text-sm px-3 py-1">
                {discount}% OFF
              </Badge>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {images.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square w-24 shrink-0 rounded-md overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'}`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          {product.category && (
            <span className="text-sm font-medium tracking-wider text-muted-foreground uppercase mb-2">
              {product.category.name}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight mb-4">{product.name}</h1>
          
          <div className="flex items-end gap-4 mb-6">
            <span className="text-3xl font-semibold">{formatCurrency(product.price)}</span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-xl text-muted-foreground line-through mb-1">
                {formatCurrency(product.comparePrice)}
              </span>
            )}
          </div>

          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
            {product.description || "No description available."}
          </p>

          <Separator className="mb-8" />

          <div className="space-y-6 mb-8">
            <div className="flex items-center gap-4">
              <span className="font-medium w-24">Availability</span>
              {product.stock > 0 ? (
                <span className="flex items-center text-green-600 font-medium">
                  <Check className="mr-2 h-4 w-4" /> In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-destructive font-medium">Out of Stock</span>
              )}
            </div>
            
            {product.sku && (
              <div className="flex items-center gap-4 text-sm">
                <span className="font-medium text-foreground w-24">SKU</span>
                <span className="text-muted-foreground">{product.sku}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <div className="flex items-center border rounded-md h-14 w-full sm:w-32 shrink-0">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-full rounded-none rounded-l-md"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1 || product.stock === 0}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <div className="flex-1 flex items-center justify-center font-semibold text-lg">
                {quantity}
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-full rounded-none rounded-r-md"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock || product.stock === 0}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <Button 
              size="lg" 
              className="h-14 flex-1 text-base" 
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addToCart.isPending}
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              {addToCart.isPending ? "Adding..." : product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
          </div>

          <div className="mt-8 p-4 bg-muted/30 rounded-lg text-sm flex flex-col gap-2">
            <p><span className="font-semibold">Free shipping</span> on all orders over $200.</p>
            <p><span className="font-semibold">Returns</span> accepted within 30 days of purchase.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
