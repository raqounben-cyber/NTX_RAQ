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
      <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-5xl bg-[#0A0A0A] min-h-screen">
        <Skeleton className="h-12 w-64 mb-16 rounded-none bg-[#1A1A1A]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8 space-y-8">
            <Skeleton className="h-80 w-full rounded-none bg-[#1A1A1A]" />
          </div>
          <div className="lg:col-span-4 space-y-8">
            <Skeleton className="h-64 w-full rounded-none bg-[#1A1A1A]" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-6 py-32 text-center bg-[#0A0A0A] min-h-screen">
        <h1 className="text-5xl font-serif font-bold uppercase tracking-tight text-white mb-6">ORDER NOT FOUND</h1>
        <p className="text-white/50 mb-10 font-bold uppercase tracking-wider">LOG ENTRY MISSING.</p>
        <Link href="/orders" className="text-sm font-bold tracking-widest uppercase text-accent hover:text-white transition-colors">RETURN TO HISTORY</Link>
      </div>
    );
  }

  const statusColor = 
    order.status === 'delivered' ? 'text-[#00FF00] border-[#00FF00]' : 
    order.status === 'cancelled' ? 'text-[#FF0000] border-[#FF0000]' : 
    'text-accent border-accent';

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-6xl animate-fade-up bg-[#0A0A0A] min-h-screen">
      <div className="mb-12">
        <Link href="/orders" className="text-xs font-bold tracking-widest uppercase text-white/50 hover:text-accent transition-colors mb-8 inline-block">
          &larr; BACK TO ORDERS
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white mb-4">
              ORDER <span className="text-accent">#{order.id.toString().padStart(6, '0')}</span>
            </h1>
            <p className="text-white/50 font-bold uppercase tracking-wider">
              LOGGED {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className={`inline-flex items-center px-6 py-3 border bg-transparent font-bold uppercase tracking-widest text-sm ${statusColor}`}>
            {order.status}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8">
          <div className="bg-[#1A1A1A] mb-12">
            <div className="border-b border-white/10 px-8 py-6">
              <h2 className="text-sm font-bold tracking-widest uppercase text-white/50">ITEMS</h2>
            </div>
            <div className="divide-y divide-white/10">
              {order.items.map((item) => (
                <div key={item.id} className="p-8 flex flex-col sm:flex-row gap-8">
                  <div className="w-24 h-32 bg-[#0A0A0A] border border-white/10 shrink-0">
                    {item.productImage ? (
                      <img 
                        src={item.productImage} 
                        alt={item.productName} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#1A1A1A]" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-4">
                      <Link 
                        href={item.productId ? `/products/${item.productId}` : "#"} 
                        className="font-serif font-bold text-2xl uppercase text-white hover:text-accent transition-colors line-clamp-2 pr-4"
                      >
                        {item.productName}
                      </Link>
                      <span className="font-bold tracking-wider text-xl text-accent">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                    <div className="text-white/50 text-sm font-bold tracking-wider uppercase">
                      {formatCurrency(item.price)} <span className="mx-2 text-white/30">×</span> {item.quantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-12">
          <div className="bg-[#1A1A1A]">
            <div className="border-b border-white/10 px-8 py-6">
              <h2 className="text-sm font-bold tracking-widest uppercase text-white/50">SUMMARY</h2>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-6 text-sm font-bold uppercase tracking-wider mb-8 text-white">
                <div className="flex justify-between">
                  <span className="text-white/50">SUBTOTAL</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">SHIPPING</span>
                  <span className="text-accent">FREE</span>
                </div>
              </div>
              <div className="border-t border-white/10 pt-8 flex justify-between items-end">
                <span className="font-serif font-bold text-2xl uppercase text-white">TOTAL</span>
                <span className="font-serif font-bold text-3xl tracking-wider text-accent">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1A1A1A]">
            <div className="border-b border-white/10 px-8 py-6">
              <h2 className="text-sm font-bold tracking-widest uppercase text-white/50">DELIVERY DATA</h2>
            </div>
            <div className="p-8 space-y-10">
              <div>
                <h4 className="text-xs font-bold text-accent uppercase tracking-widest mb-4">ADDRESS</h4>
                <div className="text-sm font-bold uppercase tracking-wider space-y-2 text-white">
                  <p>{order.shippingName}</p>
                  <p className="text-white/70">{order.shippingAddress}</p>
                  <p className="text-white/70">{order.shippingCity}</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-bold text-accent uppercase tracking-widest mb-4">CONTACT</h4>
                <div className="text-sm font-bold uppercase tracking-wider space-y-2 text-white">
                  <p>{order.shippingEmail}</p>
                  <p>{order.shippingPhone}</p>
                </div>
              </div>
              
              {order.notes && (
                <div>
                  <h4 className="text-xs font-bold text-accent uppercase tracking-widest mb-4">NOTES</h4>
                  <p className="text-sm font-bold uppercase tracking-wider text-white/70 border-l-2 border-accent pl-4 py-2 bg-[#0A0A0A] p-4">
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
