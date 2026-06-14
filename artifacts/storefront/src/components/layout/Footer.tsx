import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background pt-20 pb-10">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-24 mb-20">
          <div className="md:col-span-4 lg:col-span-5">
            <Link href="/" className="inline-block mb-6 text-3xl font-bold font-serif tracking-widest uppercase">
              LUXE
            </Link>
            <p className="text-base text-muted-foreground leading-relaxed max-w-sm">
              Curated objects for the refined life. A considered approach to retail, emphasizing craft, restraint, and timeless elegance.
            </p>
          </div>
          
          <div className="md:col-span-8 lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="font-serif font-medium text-lg mb-6 tracking-wide">Explore</h3>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><Link href="/products" className="hover:text-foreground transition-colors">The Collection</Link></li>
                <li><Link href="/categories" className="hover:text-foreground transition-colors">Categories</Link></li>
                <li><Link href="/products?featured=true" className="hover:text-foreground transition-colors">Featured Pieces</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-serif font-medium text-lg mb-6 tracking-wide">Assistance</h3>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact Concierge</Link></li>
                <li><span className="cursor-pointer hover:text-foreground transition-colors">Shipping & Returns</span></li>
                <li><span className="cursor-pointer hover:text-foreground transition-colors">Care Instructions</span></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-serif font-medium text-lg mb-6 tracking-wide">Legal</h3>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><span className="cursor-pointer hover:text-foreground transition-colors">Terms of Service</span></li>
                <li><span className="cursor-pointer hover:text-foreground transition-colors">Privacy Policy</span></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border/40 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-muted-foreground">
          <p className="tracking-wide">&copy; {new Date().getFullYear()} LUXE ATELIER. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-8 tracking-widest uppercase text-xs font-medium">
            <span className="cursor-pointer hover:text-foreground transition-colors">Instagram</span>
            <span className="cursor-pointer hover:text-foreground transition-colors">Twitter</span>
            <span className="cursor-pointer hover:text-foreground transition-colors">Pinterest</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
