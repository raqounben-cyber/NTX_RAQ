import { Link, useLocation } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({
    query: {
      enabled: isAuthenticated,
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
      <div className="container mx-auto px-4 py-24 text-center max-w-md">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground mb-6 opacity-50" />
        <h1 className="text-3xl font-serif font-bold tracking-tight mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8">Please log in to view and manage your shopping cart.</p>
        <div className="flex flex-col gap-4">
          <Button size="lg" asChild><Link href="/login">Log In</Link></Button>
          <Button size="lg" variant="outline" asChild><Link href="/products">Continue Shopping</Link></Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif font-bold tracking-tight mb-8">Shopping Cart</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-4 border-b pb-6">
                <Skeleton className="w-24 h-24 rounded-md shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </div>
            ))}
          </div>
          <div>
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-md">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground mb-6 opacity-50" />
        <h1 className="text-3xl font-serif font-bold tracking-tight mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8">Looks like you haven't added any items to your cart yet.</p>
        <Button size="lg" className="w-full" asChild>
          <Link href="/products">Discover Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold tracking-tight mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="space-y-6">
            {cart.items.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-6 border-b pb-6">
                <Link href={`/products/${item.product.id}`} className="w-full sm:w-28 shrink-0 block">
                  <div className="aspect-square bg-muted rounded-md overflow-hidden border">
                    <img 
                      src={item.product.images?.[0] || "https://placehold.co/400x400/e2e8f0/8492a6"} 
                      alt={item.product.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>
                
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <Link href={`/products/${item.product.id}`} className="font-medium text-lg hover:underline decoration-primary underline-offset-4">
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatCurrency(item.product.price)} each
                      </p>
                    </div>
                    <span className="font-semibold text-lg">{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                  
                  <div className="flex justify-between items-end mt-4">
                    <div className="flex items-center border rounded-md h-10 w-28">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-full rounded-none rounded-l-md w-8"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updateItem.isPending}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <div className="flex-1 flex items-center justify-center font-medium text-sm">
                        {item.quantity}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-full rounded-none rounded-r-md w-8"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock || updateItem.isPending}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleRemoveItem(item.productId)}
                      disabled={removeItem.isPending}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <div className="bg-muted/30 border rounded-xl p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
            
            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
            </div>
            
            <Separator className="mb-6" />
            
            <div className="flex justify-between items-center mb-8">
              <span className="font-bold text-lg">Estimated Total</span>
              <span className="font-bold text-xl">{formatCurrency(cart.total)}</span>
            </div>
            
            <Button size="lg" className="w-full h-14 text-base" onClick={() => setLocation("/checkout")}>
              Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <p className="text-xs text-center text-muted-foreground mt-4">
              Taxes and shipping calculated at checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
