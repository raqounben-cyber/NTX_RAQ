import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";

export default function OrderDetail() {
  const { id } = useParams();
  const orderId = Number(id);
  const { isAuthenticated } = useAuth();

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: {
      enabled: !!orderId && isAuthenticated,
      queryKey: getGetOrderQueryKey(orderId)
    }
  });

  if (!isAuthenticated) return null;

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-5xl">
        <Skeleton className="h-12 w-64 mb-16 rounded-sm" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8 space-y-8">
            <Skeleton className="h-80 w-full rounded-sm" />
          </div>
          <div className="lg:col-span-4 space-y-8">
            <Skeleton className="h-64 w-full rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-6 py-32 text-center">
        <h1 className="text-4xl font-serif font-light mb-6">Order Not Found</h1>
        <p className="text-muted-foreground mb-10">We couldn't locate this order in our records.</p>
        <Link href="/orders" className="text-xs font-semibold tracking-widest uppercase border-b border-foreground pb-1">Return to Orders</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-6xl animate-fade-up">
      <div className="mb-12">
        <Link href="/orders" className="text-xs font-semibold tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block">
          &larr; Back to Orders
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight mb-2">
              Order <span className="font-mono text-3xl">#{order.id.toString().padStart(6, '0')}</span>
            </h1>
            <p className="text-muted-foreground font-light">
              Placed {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="inline-flex items-center px-4 py-2 border border-border/50 bg-[#faf9f5] rounded-sm text-sm font-medium capitalize tracking-wide">
            {order.status}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8">
          <div className="border border-border/50 bg-card rounded-sm overflow-hidden mb-12">
            <div className="border-b border-border/50 px-8 py-6 bg-[#faf9f5]">
              <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">Order Items</h2>
            </div>
            <div className="divide-y divide-border/50">
              {order.items.map((item) => (
                <div key={item.id} className="p-8 flex flex-col sm:flex-row gap-8">
                  <div className="w-24 h-32 rounded-sm overflow-hidden bg-[#f0eee4] border border-border/30 shrink-0">
                    {item.productImage ? (
                      <img 
                        src={item.productImage} 
                        alt={item.productName} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-4">
                      <Link 
                        href={item.productId ? `/products/${item.productId}` : "#"} 
                        className="font-serif text-xl hover:text-muted-foreground transition-colors"
                      >
                        {item.productName}
                      </Link>
                      <span className="font-medium tracking-wide text-lg">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                    <div className="text-muted-foreground text-sm font-light">
                      {formatCurrency(item.price)} <span className="mx-2 text-xs">×</span> {item.quantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-12">
          <div className="border border-border/50 bg-[#faf9f5] rounded-sm overflow-hidden">
            <div className="border-b border-border/50 px-8 py-6">
              <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">Summary</h2>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-4 text-sm font-light mb-8">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium tracking-wide">{formatCurrency(order.totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Complimentary</span>
                </div>
              </div>
              <div className="border-t border-border/50 pt-6 flex justify-between items-end">
                <span className="font-serif text-lg">Total</span>
                <span className="font-serif text-2xl tracking-wide">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="border border-border/50 rounded-sm overflow-hidden">
            <div className="border-b border-border/50 px-8 py-6 bg-[#faf9f5]">
              <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">Delivery Information</h2>
            </div>
            <div className="p-8 space-y-8">
              <div>
                <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Shipping Address</h4>
                <div className="text-sm font-light leading-relaxed">
                  <p className="font-medium text-foreground">{order.shippingName}</p>
                  <p>{order.shippingAddress}</p>
                  <p>{order.shippingCity}</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Contact</h4>
                <div className="text-sm font-light space-y-1">
                  <p>{order.shippingEmail}</p>
                  <p className="font-mono">{order.shippingPhone}</p>
                </div>
              </div>
              
              {order.notes && (
                <div>
                  <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Concierge Notes</h4>
                  <p className="text-sm font-light italic text-muted-foreground border-l border-border pl-4 py-1">
                    {order.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
