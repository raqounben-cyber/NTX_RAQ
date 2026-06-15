import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-accent bg-[#0A0A0A] pt-20 pb-10 mt-auto">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-24 mb-20">
          <div className="md:col-span-4 lg:col-span-5">
            <Link href="/" className="inline-block mb-6 text-4xl font-bold font-serif uppercase text-white">
              LUXE
            </Link>
            <p className="text-sm font-bold uppercase tracking-widest text-white/50 leading-relaxed max-w-sm">
              PERFORMANCE IS NOT AN OPTION.
            </p>
          </div>
          
          <div className="md:col-span-8 lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-sm tracking-widest uppercase text-white mb-6">Collection</h3>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/50">
                <li><Link href="/products" className="hover:text-accent transition-colors">All Gear</Link></li>
                <li><Link href="/products?featured=true" className="hover:text-accent transition-colors">Performance</Link></li>
                <li><Link href="/products" className="hover:text-accent transition-colors">New Arrivals</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-sm tracking-widest uppercase text-white mb-6">Categories</h3>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/50">
                <li><Link href="/categories" className="hover:text-accent transition-colors">Training</Link></li>
                <li><Link href="/categories" className="hover:text-accent transition-colors">Running</Link></li>
                <li><Link href="/categories" className="hover:text-accent transition-colors">Recovery</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-sm tracking-widest uppercase text-white mb-6">Company</h3>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/50">
                <li><Link href="/about" className="hover:text-accent transition-colors">Our Story</Link></li>
                <li><Link href="/athletes" className="hover:text-accent transition-colors">Athletes</Link></li>
                <li><Link href="/careers" className="hover:text-accent transition-colors">Careers</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-sm tracking-widest uppercase text-white mb-6">Support</h3>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/50">
                <li><Link href="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
                <li><span className="cursor-pointer hover:text-accent transition-colors">Shipping</span></li>
                <li><span className="cursor-pointer hover:text-accent transition-colors">Returns</span></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-xs font-bold uppercase tracking-widest text-white/50">
          <p>&copy; {new Date().getFullYear()} LUXE PERFORMANCE. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-8">
            <span className="cursor-pointer hover:text-accent transition-colors">Instagram</span>
            <span className="cursor-pointer hover:text-accent transition-colors">Twitter</span>
            <span className="cursor-pointer hover:text-accent transition-colors">YouTube</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
