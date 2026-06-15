import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useRegister } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const registerSchema = z.object({
  name: z.string().min(2, { message: "REQUIRED" }),
  email: z.string().email({ message: "INVALID EMAIL" }),
  password: z.string().min(6, { message: "MIN 6 CHARS" }),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof registerSchema>) => {
    registerMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
          toast({
            title: "ACCESS GRANTED",
            description: "PROFILE INITIATED.",
          });
          setLocation("/");
        },
        onError: (error) => {
          toast({
            title: "REGISTRATION FAILED",
            description: "UNABLE TO CREATE PROFILE.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex animate-fade-up bg-[#0A0A0A]">
      <div className="hidden lg:block w-1/2 relative bg-[#0A0A0A]">
        <img 
          src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070" 
          alt="Luxe Training" 
          className="w-full h-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-16">
          <h2 className="font-serif text-7xl font-bold uppercase text-white mb-6 leading-none">LUXE</h2>
          <p className="font-bold uppercase tracking-widest text-accent text-xl">DEMAND THE IMPOSSIBLE.</p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 lg:p-24 border-l border-white/10">
        <div className="w-full max-w-md">
          <div className="mb-16 lg:hidden">
            <h2 className="font-serif text-6xl font-bold uppercase text-white text-center">LUXE</h2>
          </div>
          
          <div className="mb-12">
            <h1 className="text-4xl font-serif font-bold uppercase tracking-tight text-white mb-4">INITIATE PROFILE</h1>
            <p className="text-white/50 font-bold uppercase tracking-wider text-sm">JOIN THE ELITE.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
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
                name="email"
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
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">PASSWORD</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-14 rounded-none border-white/20 bg-[#1A1A1A] text-white font-bold focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                    </FormControl>
                    <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                  </FormItem>
                )}
              />
              
              <Button type="submit" className="w-full h-16 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90 mt-8" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "PROCESSING..." : "SUBMIT"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-12 pt-8 border-t border-white/10 text-center">
            <p className="text-sm text-white/50 font-bold uppercase tracking-wider mb-4">EXISTING PROFILE?</p>
            <Link href="/login" className="text-sm font-bold tracking-widest uppercase text-accent hover:text-white transition-colors">
              AUTHENTICATE
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
