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
  shippingName: z.string().min(2, { message: "REQUIRED" }),
  shippingEmail: z.string().email({ message: "INVALID EMAIL" }),
  shippingPhone: z.string().min(5, { message: "REQUIRED" }),
  shippingAddress: z.string().min(10, { message: "REQUIRED" }),
  shippingCity: z.string().min(2, { message: "REQUIRED" }),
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
        title: "AUTHENTICATION REQUIRED",
        description: "PLEASE LOG IN TO PROCEED.",
        variant: "destructive"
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
        title: "EMPTY BAG",
        description: "ADD GEAR BEFORE CHECKOUT.",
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
                title: "ORDER CONFIRMED",
                description: `ORDER #${order.id} PROCESSING.`,
              });
              setLocation(`/orders/${order.id}`);
            }
          });
        },
        onError: (error) => {
          toast({
            title: "CHECKOUT FAILED",
            description: error.message || "UNABLE TO PROCESS ORDER.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isAuthLoading || isCartLoading) {
    return <div className="container mx-auto p-12 text-center text-white font-bold tracking-widest uppercase">LOADING...</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-6 py-32 text-center flex flex-col items-center bg-[#0A0A0A] min-h-screen">
        <h1 className="text-5xl font-serif font-bold uppercase tracking-tight text-white mb-6">CHECKOUT UNAVAILABLE</h1>
        <p className="text-white/50 mb-12 font-bold uppercase tracking-wider">CART IS EMPTY.</p>
        <Button asChild className="h-16 px-12 rounded-none bg-accent text-white font-bold tracking-widest uppercase hover:bg-accent/90"><Link href="/products">SHOP COLLECTION</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 animate-fade-up bg-[#0A0A0A] min-h-screen">
      <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white mb-16 text-center">CHECKOUT</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-24 max-w-7xl mx-auto">
        <div className="lg:col-span-7 xl:col-span-8">
          <h2 className="text-2xl font-serif font-bold uppercase tracking-tight text-white mb-10 border-b border-white/10 pb-4">DELIVERY INFO</h2>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" id="checkout-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="shippingName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">FULL NAME</FormLabel>
                      <FormControl>
                        <Input className="h-14 rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                      </FormControl>
                      <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shippingEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">EMAIL</FormLabel>
                      <FormControl>
                        <Input type="email" className="h-14 rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                      </FormControl>
                      <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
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
                      <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">PHONE</FormLabel>
                      <FormControl>
                        <Input className="h-14 rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                      </FormControl>
                      <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shippingCity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">CITY</FormLabel>
                      <FormControl>
                        <Input className="h-14 rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                      </FormControl>
                      <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="shippingAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">STREET ADDRESS</FormLabel>
                    <FormControl>
                      <Input className="h-14 rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                    </FormControl>
                    <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">DELIVERY NOTES (OPTIONAL)</FormLabel>
                    <FormControl>
                      <Textarea className="resize-none min-h-[120px] rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent p-4" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-[#1A1A1A] p-8 md:p-10 sticky top-32">
            <h2 className="text-2xl font-serif font-bold uppercase tracking-tight text-white mb-8 border-b border-white/10 pb-4">ORDER SUMMARY</h2>
            
            <div className="space-y-6 mb-10 max-h-[40vh] overflow-y-auto pr-2 scrollbar-hide">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-24 bg-[#0A0A0A] shrink-0 border border-white/10">
                    <img 
                      src={item.product.images?.[0] || "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=200"} 
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <span className="font-bold uppercase text-white line-clamp-2 text-sm mb-1">{item.product.name}</span>
                    <span className="text-xs font-bold text-white/50 mb-2 tracking-wider">QTY: {item.quantity}</span>
                    <span className="font-bold tracking-wider text-accent text-sm">{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <Separator className="bg-white/10 mb-8" />
            
            <div className="space-y-4 text-sm font-bold uppercase tracking-wider mb-8">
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
            
            <Button 
              type="submit" 
              form="checkout-form" 
              size="lg" 
              className="w-full h-16 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90 transition-all"
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? "PROCESSING..." : "SUBMIT ORDER"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
