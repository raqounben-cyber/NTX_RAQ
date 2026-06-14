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
        title: "Inquiry Received",
        description: "Our concierge team will contact you shortly.",
      });
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-32 animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 max-w-7xl mx-auto">
        <div>
          <h1 className="text-5xl md:text-6xl font-serif font-light tracking-tight mb-8 leading-none">Contact<br />The Atelier</h1>
          <p className="text-lg text-muted-foreground font-light mb-16 leading-relaxed max-w-md">
            For styling advice, bespoke requests, or inquiries regarding your collection, our dedicated concierge is at your service.
          </p>

          <div className="space-y-12">
            <div>
              <h3 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">Direct Contact</h3>
              <p className="text-xl font-serif tracking-wide text-foreground">+1 (800) 555-LUXE</p>
              <p className="text-xl font-serif tracking-wide text-foreground mt-2">concierge@luxeatelier.com</p>
            </div>
            
            <div>
              <h3 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">Hours of Service</h3>
              <div className="text-sm font-light space-y-2 text-foreground/80">
                <p>Monday - Friday: 9AM - 8PM EST</p>
                <p>Saturday - Sunday: 10AM - 6PM EST</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">Flagship Location</h3>
              <div className="text-sm font-light space-y-1 text-foreground/80">
                <p className="font-medium text-foreground">New York</p>
                <p>150 Fifth Avenue</p>
                <p>New York, NY 10010</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border/50 p-8 md:p-12 rounded-sm">
          <h2 className="text-2xl font-serif mb-8">Send an Inquiry</h2>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label htmlFor="name" className="text-xs uppercase tracking-widest text-muted-foreground block mb-2">Full Name</label>
              <Input id="name" required className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs uppercase tracking-widest text-muted-foreground block mb-2">Email Address</label>
              <Input id="email" type="email" required className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="subject" className="text-xs uppercase tracking-widest text-muted-foreground block mb-2">Subject</label>
              <Input id="subject" required className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="message" className="text-xs uppercase tracking-widest text-muted-foreground block mb-2">Message</label>
              <Textarea id="message" rows={6} className="resize-none rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground p-4" required />
            </div>
            
            <Button type="submit" className="w-full h-14 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90 transition-all mt-4" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Submit Inquiry"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
