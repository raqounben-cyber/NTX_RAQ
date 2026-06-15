import { Link } from "wouter";
import { useListOrders } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";

export default function Orders() {
  const { isAuthenticated } = useAuth();
  
  const { data: ordersData, isLoading } = useListOrders(
    {}, 
    {
      query: {
        enabled: isAuthenticated,
        queryKey: ["orders", "list"]
      }
    }
  );

  if (!isAuthenticated) return null;

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-6xl animate-fade-up bg-[#0A0A0A] min-h-screen">
      <div className="flex items-center justify-between mb-16">
        <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white">ORDER HISTORY</h1>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-none bg-[#1A1A1A]" />
          ))}
        </div>
      ) : !ordersData || ordersData.orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 px-6 text-center bg-[#1A1A1A]">
          <h3 className="text-4xl font-serif font-bold uppercase text-white mb-6">NO PREVIOUS ORDERS</h3>
          <p className="text-white/50 mb-10 font-bold uppercase tracking-wider">
            YOUR HISTORY IS EMPTY. START BUILDING IT.
          </p>
          <Button asChild className="h-16 px-12 rounded-none bg-accent text-white font-bold tracking-widest uppercase hover:bg-accent/90"><Link href="/products">SHOP COLLECTION</Link></Button>
        </div>
      ) : (
        <div className="space-y-8">
          {ordersData.orders.map((order) => {
            const statusColor = 
              order.status === 'delivered' ? 'text-[#00FF00]' : 
              order.status === 'cancelled' ? 'text-[#FF0000]' : 
              'text-accent';

            return (
              <div key={order.id} className="bg-[#1A1A1A] border border-white/10 hover:border-accent transition-colors">
                <div className="border-b border-white/10 px-8 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full md:w-auto">
                    <div>
                      <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">ORDER</p>
                      <p className="font-bold text-white uppercase text-lg">#{order.id.toString().padStart(6, '0')}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">DATE</p>
                      <p className="font-bold text-white uppercase text-sm">
                        {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">STATUS</p>
                      <p className={`font-bold uppercase text-sm ${statusColor}`}>{order.status}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">TOTAL</p>
                      <p className="font-bold text-accent tracking-wider text-lg">{formatCurrency(order.totalAmount)}</p>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="h-12 px-8 rounded-none text-xs tracking-widest uppercase font-bold border-accent text-accent hover:bg-accent hover:text-white w-full md:w-auto mt-4 md:mt-0" asChild>
                    <Link href={`/orders/${order.id}`}>
                      VIEW LOG
                    </Link>
                  </Button>
                </div>
                
                <div className="p-8">
                  <div className="flex items-center gap-6 overflow-x-auto pb-2 scrollbar-hide">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex flex-col items-center gap-3 shrink-0">
                        <div className="w-24 h-32 bg-[#0A0A0A] border border-white/10 overflow-hidden">
                          {item.productImage ? (
                            <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-[#1A1A1A]" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
