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
  name: z.string().min(2, { message: "Name is required" }),
  email: z.string().email({ message: "Valid email is required" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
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
            title: "Welcome to Luxe",
            description: "Your account has been established.",
          });
          setLocation("/");
        },
        onError: (error) => {
          toast({
            title: "Registration Failed",
            description: "Unable to create your account. Please verify details.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex animate-fade-up">
      <div className="hidden lg:block w-1/2 relative bg-[#f0eee4]">
        <div className="absolute inset-0 bg-black/5 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1200&auto=format&fit=crop" 
          alt="Interior elegance" 
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
        <div className="absolute bottom-12 left-12 z-20 text-white max-w-sm">
          <h2 className="font-serif text-3xl mb-4 leading-tight">Elevate your daily rituals.</h2>
          <p className="font-light opacity-80 text-sm leading-relaxed">Join an exclusive circle of individuals who value timeless design and unparalleled craftsmanship.</p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 lg:p-24 bg-background">
        <div className="w-full max-w-md">
          <div className="mb-12">
            <h1 className="text-4xl font-serif font-light tracking-tight mb-4">Create Account</h1>
            <p className="text-muted-foreground font-light">Establish your presence in our curated world.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Full Name</FormLabel>
                    <FormControl>
                      <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" className="w-full h-14 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90 mt-8" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Creating..." : "Establish Account"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-12 pt-8 border-t border-border/50 text-center">
            <p className="text-sm text-muted-foreground font-light mb-4">Already established an account?</p>
            <Link href="/login" className="text-xs font-semibold tracking-widest uppercase border-b border-foreground pb-1 hover:text-muted-foreground hover:border-muted-foreground transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
