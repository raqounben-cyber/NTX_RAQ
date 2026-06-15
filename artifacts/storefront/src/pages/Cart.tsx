import { Link, useLocation } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, X, ShoppingBag } from "lucide-react";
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
      <div className="container mx-auto px-6 py-32 text-center flex flex-col items-center animate-fade-up bg-[#0A0A0A] min-h-screen">
        <ShoppingBag className="h-24 w-24 text-accent mb-8" />
        <h1 className="text-5xl font-serif font-bold uppercase tracking-tight text-white mb-6">SIGN IN REQUIRED</h1>
        <p className="text-white/50 mb-12 font-bold uppercase tracking-wider">
          AUTHENTICATE TO VIEW YOUR CART.
        </p>
        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-md">
          <Button size="lg" className="flex-1 h-14 rounded-none bg-accent text-white font-bold tracking-widest uppercase hover:bg-accent/90" asChild>
            <Link href="/login">SIGN IN</Link>
          </Button>
          <Button size="lg" variant="outline" className="flex-1 h-14 rounded-none bg-transparent border-white/20 text-white font-bold tracking-widest uppercase hover:bg-white/10 hover:text-white" asChild>
            <Link href="/products">SHOP GEAR</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 bg-[#0A0A0A] min-h-screen">
        <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white mb-16">CART</h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-24">
          <div className="lg:col-span-7 xl:col-span-8 space-y-10">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-8 border-b border-white/10 pb-10">
                <Skeleton className="w-32 h-40 rounded-none bg-[#1A1A1A] shrink-0" />
                <div className="flex-1 space-y-4 pt-2">
                  <Skeleton className="h-8 w-2/3 rounded-none bg-[#1A1A1A]" />
                  <Skeleton className="h-6 w-1/4 rounded-none bg-[#1A1A1A]" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <Skeleton className="h-80 w-full rounded-none bg-[#1A1A1A]" />
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty) {
    return (
      <div className="container mx-auto px-6 py-32 text-center flex flex-col items-center animate-fade-up bg-[#0A0A0A] min-h-screen">
        <ShoppingBag className="h-24 w-24 text-white/20 mb-8" />
        <h1 className="text-5xl font-serif font-bold uppercase tracking-tight text-white mb-6">CART IS EMPTY</h1>
        <p className="text-white/50 mb-12 font-bold uppercase tracking-wider">
          GEAR UP FOR YOUR NEXT SESSION.
        </p>
        <Button size="lg" className="h-16 px-12 rounded-none bg-accent text-white font-bold tracking-widest uppercase hover:bg-accent/90" asChild>
          <Link href="/products">SHOP COLLECTION</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 animate-fade-up bg-[#0A0A0A] min-h-screen">
      <div className="flex items-center justify-between mb-16">
        <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white">CART</h1>
        <span className="text-lg font-bold tracking-widest uppercase text-accent border border-accent px-4 py-2">{cart.itemCount} ITEMS</span>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-24">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="space-y-10">
            {cart.items.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-8 border-b border-white/10 pb-10">
                <Link href={`/products/${item.product.id}`} className="w-full sm:w-40 shrink-0 block">
                  <div className="aspect-[3/4] bg-[#1A1A1A] overflow-hidden">
                    <img 
                      src={item.product.images?.[0] || "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=400&auto=format&fit=crop"} 
                      alt={item.product.name} 
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                  </div>
                </Link>
                
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <Link href={`/products/${item.product.id}`} className="font-serif font-bold text-2xl uppercase text-white hover:text-accent transition-colors">
                        {item.product.name}
                      </Link>
                      <button 
                        className="text-white/50 hover:text-[#FF0000] transition-colors p-1"
                        onClick={() => handleRemoveItem(item.productId)}
                        disabled={removeItem.isPending}
                        aria-label="Remove item"
                      >
                        <X className="h-6 w-6" strokeWidth={2} />
                      </button>
                    </div>
                    <p className="text-xl font-bold tracking-wider text-accent mb-6">
                      {formatCurrency(item.product.price)}
                    </p>
                  </div>
                  
                  <div className="flex justify-between items-end mt-6">
                    <div className="flex items-center border border-white/20 bg-[#1A1A1A] h-12 w-32">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-full rounded-none w-10 text-white hover:bg-white/10 hover:text-white"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updateItem.isPending}
                      >
                        <Minus className="h-4 w-4" strokeWidth={2} />
                      </Button>
                      <div className="flex-1 flex items-center justify-center font-bold text-white text-lg">
                        {item.quantity}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-full rounded-none w-10 text-white hover:bg-white/10 hover:text-white"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock || updateItem.isPending}
                      >
                        <Plus className="h-4 w-4" strokeWidth={2} />
                      </Button>
                    </div>
                    
                    <span className="font-bold tracking-wider text-xl text-white">TOTAL: {formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-[#1A1A1A] p-8 md:p-10 sticky top-32">
            <h2 className="text-2xl font-serif font-bold uppercase tracking-tight text-white mb-8 border-b border-white/10 pb-4">SUMMARY</h2>
            
            <div className="space-y-6 mb-8 font-bold tracking-wider uppercase text-sm">
              <div className="flex justify-between items-center">
                <span className="text-white/50">SUBTOTAL</span>
                <span className="text-white">{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">SHIPPING</span>
                <span className="text-accent">FREE</span>
              </div>
            </div>
            
            <Separator className="bg-white/10 mb-8" />
            
            <div className="flex justify-between items-end mb-10">
              <span className="font-serif font-bold text-3xl uppercase text-white">TOTAL</span>
              <span className="font-serif font-bold text-4xl tracking-wider text-accent">{formatCurrency(cart.total)}</span>
            </div>
            
            <Button size="lg" className="w-full h-16 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90 transition-colors" onClick={() => setLocation("/checkout")}>
              CHECKOUT
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
