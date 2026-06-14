import { Link, useLocation } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetCartQueryKey(),
    }
  });

  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    updateItem.mutate({
      id: productId,
      data: { quantity: newQuantity }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    });
  };

  const handleRemoveItem = (productId: number) => {
    removeItem.mutate({ id: productId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-6 py-32 text-center max-w-lg flex flex-col items-center animate-fade-up">
        <h1 className="text-4xl font-serif font-light tracking-tight mb-6">Your Bag is Empty</h1>
        <p className="text-muted-foreground mb-10 font-light leading-relaxed">
          Please sign in to view your selection or continue exploring our collections.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <Button size="lg" className="flex-1 rounded-sm text-xs tracking-widest uppercase" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button size="lg" variant="outline" className="flex-1 rounded-sm text-xs tracking-widest uppercase border-border hover:bg-secondary" asChild>
            <Link href="/products">Explore</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16 md:py-24">
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight mb-16">Shopping Bag</h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-24">
          <div className="lg:col-span-7 xl:col-span-8 space-y-10">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-8 border-b border-border/50 pb-10">
                <Skeleton className="w-32 h-40 rounded-sm shrink-0" />
                <div className="flex-1 space-y-4 pt-2">
                  <Skeleton className="h-6 w-1/3 rounded-sm" />
                  <Skeleton className="h-4 w-1/4 rounded-sm" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <Skeleton className="h-80 w-full rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty) {
    return (
      <div className="container mx-auto px-6 py-32 text-center max-w-lg flex flex-col items-center animate-fade-up">
        <h1 className="text-4xl font-serif font-light tracking-tight mb-6">Your Bag is Empty</h1>
        <p className="text-muted-foreground mb-10 font-light leading-relaxed">
          You haven't added any pieces to your bag yet. Discover our latest arrivals.
        </p>
        <Button size="lg" className="w-full sm:w-auto px-10 h-14 rounded-sm text-xs tracking-widest uppercase font-semibold" asChild>
          <Link href="/products">Discover Collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 animate-fade-up">
      <div className="flex items-center justify-between mb-16">
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight">Shopping Bag</h1>
        <span className="text-sm font-medium tracking-widest uppercase text-muted-foreground">{cart.itemCount} {cart.itemCount === 1 ? 'Piece' : 'Pieces'}</span>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-24">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="space-y-10">
            {cart.items.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-8 border-b border-border/50 pb-10">
                <Link href={`/products/${item.product.id}`} className="w-full sm:w-32 shrink-0 block">
                  <div className="aspect-[3/4] bg-[#f0eee4] rounded-sm overflow-hidden border border-border/30">
                    <img 
                      src={item.product.images?.[0] || "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=400&auto=format&fit=crop"} 
                      alt={item.product.name} 
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                </Link>
                
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <Link href={`/products/${item.product.id}`} className="font-serif text-xl md:text-2xl text-foreground hover:text-foreground/70 transition-colors">
                        {item.product.name}
                      </Link>
                      <button 
                        className="text-muted-foreground hover:text-destructive transition-colors p-1"
                        onClick={() => handleRemoveItem(item.productId)}
                        disabled={removeItem.isPending}
                        aria-label="Remove item"
                      >
                        <X className="h-5 w-5" strokeWidth={1.5} />
                      </button>
                    </div>
                    {item.product.category && (
                      <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">
                        {item.product.category.name}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-end mt-6">
                    <div className="flex items-center border border-border rounded-sm h-10 w-28">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-full rounded-none rounded-l-sm w-8 hover:bg-transparent hover:opacity-70"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updateItem.isPending}
                      >
                        <Minus className="h-3 w-3" strokeWidth={1.5} />
                      </Button>
                      <div className="flex-1 flex items-center justify-center font-mono text-sm">
                        {item.quantity}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-full rounded-none rounded-r-sm w-8 hover:bg-transparent hover:opacity-70"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock || updateItem.isPending}
                      >
                        <Plus className="h-3 w-3" strokeWidth={1.5} />
                      </Button>
                    </div>
                    
                    <span className="font-medium tracking-wide text-lg">{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-[#faf9f5] border border-border/50 rounded-sm p-8 md:p-10 sticky top-32">
            <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-8 border-b border-border/50 pb-4">Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-sm font-light">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium tracking-wide">{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-light">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Complimentary</span>
              </div>
            </div>
            
            <Separator className="bg-border/50 mb-6" />
            
            <div className="flex justify-between items-center mb-10">
              <span className="font-serif text-xl">Total</span>
              <span className="font-serif text-2xl tracking-wide">{formatCurrency(cart.total)}</span>
            </div>
            
            <Button size="lg" className="w-full h-14 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90 transition-all" onClick={() => setLocation("/checkout")}>
              Secure Checkout
            </Button>
            
            <p className="text-xs text-center text-muted-foreground mt-6 font-light">
              Taxes calculated at checkout if applicable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
