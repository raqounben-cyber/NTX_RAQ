import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="inline-block mb-4 text-2xl font-bold font-serif tracking-tighter">
              LUXE
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              A premium e-commerce platform where every product feels hand-selected and every interaction feels considered.
            </p>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Shop</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-foreground transition-colors">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-foreground transition-colors">Categories</Link></li>
              <li><Link href="/products?featured=true" className="hover:text-foreground transition-colors">Featured</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact Us</Link></li>
              <li><span className="cursor-pointer hover:text-foreground transition-colors">Shipping & Returns</span></li>
              <li><span className="cursor-pointer hover:text-foreground transition-colors">FAQ</span></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span className="cursor-pointer hover:text-foreground transition-colors">Terms of Service</span></li>
              <li><span className="cursor-pointer hover:text-foreground transition-colors">Privacy Policy</span></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Luxe Store. All rights reserved.</p>
          <div className="flex gap-4">
            {/* Social icons would go here */}
            <span className="cursor-pointer hover:text-foreground">Instagram</span>
            <span className="cursor-pointer hover:text-foreground">Twitter</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
