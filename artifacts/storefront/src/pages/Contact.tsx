import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function Contact() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "INQUIRY LOGGED",
        description: "SUPPORT TEAM HAS BEEN NOTIFIED.",
      });
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-32 animate-fade-up bg-[#0A0A0A] min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 max-w-7xl mx-auto">
        <div>
          <div className="w-12 h-1 bg-accent mb-6" />
          <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white mb-8 leading-none">CONTACT SUPPORT</h1>
          <p className="text-lg text-white/50 font-bold uppercase tracking-wider mb-16 leading-relaxed max-w-md">
            GEAR ISSUES, PERFORMANCE INQUIRIES, OR ORDER SUPPORT. WE'RE READY.
          </p>

          <div className="space-y-12">
            <div>
              <h3 className="text-xs font-bold tracking-widest uppercase text-accent mb-4">DIRECT LINE</h3>
              <p className="text-2xl font-serif font-bold tracking-wider text-white">1-800-LUXE-PERF</p>
              <p className="text-2xl font-serif font-bold tracking-wider text-white mt-2">SUPPORT@LUXE.COM</p>
            </div>
            
            <div>
              <h3 className="text-xs font-bold tracking-widest uppercase text-accent mb-4">OPERATIONAL HOURS</h3>
              <div className="text-sm font-bold tracking-wider space-y-2 text-white/80">
                <p>MON - FRI // 0500 - 2000 EST</p>
                <p>SAT - SUN // 0800 - 1800 EST</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-widest uppercase text-accent mb-4">GLOBAL HQ</h3>
              <div className="text-sm font-bold tracking-wider space-y-1 text-white/80 uppercase">
                <p className="text-white">LUXE PERFORMANCE</p>
                <p>1 PERFORMANCE WAY</p>
                <p>PORTLAND, OR 97205</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1A1A1A] p-8 md:p-12 border border-white/10">
          <h2 className="text-3xl font-serif font-bold uppercase text-white mb-8 border-b border-white/10 pb-4">SUBMIT TICKET</h2>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label htmlFor="name" className="text-xs uppercase font-bold tracking-widest text-white/50 block mb-2">FULL NAME</label>
              <Input id="name" required className="h-14 rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs uppercase font-bold tracking-widest text-white/50 block mb-2">EMAIL</label>
              <Input id="email" type="email" required className="h-14 rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="subject" className="text-xs uppercase font-bold tracking-widest text-white/50 block mb-2">SUBJECT</label>
              <Input id="subject" required className="h-14 rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="message" className="text-xs uppercase font-bold tracking-widest text-white/50 block mb-2">MESSAGE</label>
              <Textarea id="message" rows={6} className="resize-none min-h-[150px] rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent p-4" required />
            </div>
            
            <Button type="submit" className="w-full h-16 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90 transition-all mt-4" disabled={isSubmitting}>
              {isSubmitting ? "TRANSMITTING..." : "SUBMIT TICKET"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
