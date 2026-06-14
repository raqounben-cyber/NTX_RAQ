import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useGetCart, useCreateOrder, useClearCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

const checkoutSchema = z.object({
  shippingName: z.string().min(2, { message: "Name is required" }),
  shippingEmail: z.string().email({ message: "Valid email is required" }),
  shippingPhone: z.string().min(5, { message: "Phone number is required" }),
  shippingAddress: z.string().min(10, { message: "Full address is required" }),
  shippingCity: z.string().min(2, { message: "City is required" }),
  notes: z.string().optional(),
});

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to proceed with checkout",
      });
      setLocation("/login");
    }
  }, [isAuthenticated, isAuthLoading, setLocation, toast]);

  const { data: cart, isLoading: isCartLoading } = useGetCart({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetCartQueryKey(),
    }
  });

  const createOrder = useCreateOrder();
  const clearCart = useClearCart();

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingName: user?.name || "",
      shippingEmail: user?.email || "",
      shippingPhone: user?.phone || "",
      shippingAddress: user?.address || "",
      shippingCity: "",
      notes: "",
    },
  });

  const onSubmit = (values: z.infer<typeof checkoutSchema>) => {
    if (!cart || cart.items.length === 0) {
      toast({
        title: "Empty Bag",
        description: "Your bag is empty. Please select pieces before checking out.",
        variant: "destructive"
      });
      return;
    }

    createOrder.mutate(
      { data: values },
      {
        onSuccess: (order) => {
          clearCart.mutate(undefined, {
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
              toast({
                title: "Order Placed Successfully",
                description: `Your order #${order.id} has been confirmed.`,
              });
              setLocation(`/orders/${order.id}`);
            }
          });
        },
        onError: (error) => {
          toast({
            title: "Checkout Failed",
            description: error.message || "Failed to process your order. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isAuthLoading || isCartLoading) {
    return <div className="container mx-auto p-12 text-center">Loading...</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-6 py-32 text-center max-w-lg animate-fade-up">
        <h1 className="text-4xl font-serif font-light mb-6">Checkout Unavailable</h1>
        <p className="text-muted-foreground mb-10 font-light">Your selection is currently empty.</p>
        <Button asChild className="rounded-sm h-12 px-8 tracking-widest text-xs uppercase"><Link href="/products">Return to Collection</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 animate-fade-up">
      <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight mb-16 text-center">Secure Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-24 max-w-7xl mx-auto">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="bg-transparent">
            <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground border-b border-border/50 pb-4 mb-10">Delivery Details</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" id="checkout-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="shippingName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Full Name</FormLabel>
                        <FormControl>
                          <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shippingEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Email Address</FormLabel>
                        <FormControl>
                          <Input type="email" className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="shippingPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Contact Number</FormLabel>
                        <FormControl>
                          <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shippingCity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">City / Emirate</FormLabel>
                        <FormControl>
                          <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="shippingAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Full Address</FormLabel>
                      <FormControl>
                        <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" placeholder="Building, Street, Area" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Concierge Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Special instructions for delivery..." className="resize-none min-h-[100px] rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground p-4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </div>
        </div>
        
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-[#faf9f5] border border-border/50 rounded-sm p-8 md:p-10 sticky top-32">
            <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-8 border-b border-border/50 pb-4">Order Summary</h2>
            
            <div className="space-y-6 mb-10 max-h-[40vh] overflow-y-auto pr-4 scrollbar-hide">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-6">
                  <div className="w-20 h-24 rounded-sm overflow-hidden bg-[#f0eee4] shrink-0 border border-border/30">
                    <img 
                      src={item.product.images?.[0] || "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=200"} 
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <span className="font-serif text-lg leading-tight line-clamp-2 mb-1">{item.product.name}</span>
                    <span className="text-xs text-muted-foreground mb-2">Qty: {item.quantity}</span>
                    <span className="font-medium tracking-wide text-sm">{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <Separator className="bg-border/50 mb-6" />
            
            <div className="space-y-4 text-sm font-light mb-8">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium tracking-wide">{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Complimentary</span>
              </div>
            </div>
            
            <Separator className="bg-border/50 mb-6" />
            
            <div className="flex justify-between items-end mb-10">
              <span className="font-serif text-xl">Total</span>
              <span className="font-serif text-2xl tracking-wide">{formatCurrency(cart.total)}</span>
            </div>
            
            <Button 
              type="submit" 
              form="checkout-form" 
              size="lg" 
              className="w-full h-14 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90 transition-all"
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? "Processing..." : "Confirm Purchase"}
            </Button>
            
            <p className="text-[10px] uppercase tracking-widest text-center text-muted-foreground mt-6 font-light leading-relaxed">
              By confirming, you accept our bespoke terms of service and privacy policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
