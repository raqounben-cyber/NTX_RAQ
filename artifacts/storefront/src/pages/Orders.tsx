import { Link } from "wouter";
import { useListOrders } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight } from "lucide-react";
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

  if (!isAuthenticated) return null; // RootLayout handles redirect

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-6xl animate-fade-up">
      <div className="flex items-center justify-between mb-16">
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight">Order History</h1>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-sm" />
          ))}
        </div>
      ) : !ordersData || ordersData.orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 px-6 text-center border border-border/50 bg-[#faf9f5] rounded-sm">
          <h3 className="text-3xl font-serif font-light mb-4">No Previous Orders</h3>
          <p className="text-muted-foreground mb-10 font-light">
            You haven't made any purchases yet. Discover our collection.
          </p>
          <Button asChild className="h-12 px-10 rounded-sm text-xs tracking-widest uppercase font-semibold"><Link href="/products">Explore Collection</Link></Button>
        </div>
      ) : (
        <div className="space-y-8">
          {ordersData.orders.map((order) => (
            <div key={order.id} className="border border-border/50 bg-card rounded-sm overflow-hidden hover:border-foreground/20 transition-colors">
              <div className="bg-[#faf9f5] border-b border-border/50 px-8 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full md:w-auto">
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Order</p>
                    <p className="font-mono text-sm">#{order.id.toString().padStart(6, '0')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Date</p>
                    <p className="font-medium text-sm">
                      {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Status</p>
                    <p className="font-medium text-sm capitalize">{order.status}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Total</p>
                    <p className="font-medium tracking-wide text-sm">{formatCurrency(order.totalAmount)}</p>
                  </div>
                </div>
                
                <Button variant="outline" className="h-10 px-6 rounded-sm text-xs tracking-widest uppercase border-border hover:bg-secondary w-full md:w-auto mt-4 md:mt-0" asChild>
                  <Link href={`/orders/${order.id}`}>
                    View Details
                  </Link>
                </Button>
              </div>
              
              <div className="p-8">
                <div className="flex items-center gap-6 overflow-x-auto pb-2 scrollbar-hide">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex flex-col items-center gap-3 shrink-0">
                      <div className="w-20 h-28 bg-[#f0eee4] rounded-sm border border-border/30 overflow-hidden">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center text-xs text-muted-foreground">Image</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
