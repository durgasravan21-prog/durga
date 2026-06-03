import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Music, ArrowRight, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { auth } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      toast.success("Login successful!");
      window.location.href = data.role === "admin" ? "/admin" : "/dashboard";
    },
    onError: (err) => {
      toast.error(err.message || "Login failed");
    },
  });

  const firebaseLoginMutation = trpc.auth.firebaseLogin.useMutation({
    onSuccess: (data) => {
      toast.success("Google Login successful!");
      window.location.href = data.role === "admin" ? "/admin" : "/dashboard";
    },
    onError: (err) => {
      toast.error(err.message || "Google Login failed");
    },
  });

  const handleGoogleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      
      // Send token to backend to create session
      firebaseLoginMutation.mutate({ idToken });
    } catch (error: any) {
      toast.error(error.message || "Google Sign-In failed");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({
      email: formData.email,
      password: formData.password,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Redirect if already logged in
  if (user && !loading) {
    const target = (user as any).role === "admin" ? "/admin" : "/dashboard";
    setLocation(target);
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center py-12">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md space-y-8 px-4"
      >
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center gap-3 mb-4 group">
            <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-white shadow-lg shadow-orange-500/30 group-hover:shadow-orange-500/50 transition-shadow">
              <img src="https://www.lpu.in/images/logo/logo.png" alt="LPU Logo" className="h-10 w-10 object-contain" />
            </div>
          </Link>
          <h2 className="text-3xl font-bold tracking-tight text-white font-mono uppercase">
            Sign In
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Welcome back to PULSE
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-xl">
          <div className="space-y-2">
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="email"
                type="email"
                placeholder="Email Address"
                className="pl-10 bg-black/50 border-white/10 text-white"
                required
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="password"
                type="password"
                placeholder="Password"
                className="pl-10 bg-black/50 border-white/10 text-white"
                required
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full btn-neon h-12 text-md mt-2"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in..." : (
              <>
                Sign In <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>

          <p className="text-center text-sm text-gray-400 pt-4">
            Don't have an account?{" "}
            <Link href="/register" className="text-orange-400 hover:text-orange-300 transition-colors">
              Sign Up
            </Link>
          </p>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-black/50 px-2 text-gray-400">Or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-12 bg-white/5 border-white/10 hover:bg-white/10 text-white"
            onClick={handleGoogleSignIn}
            disabled={firebaseLoginMutation.isPending}
          >
            {firebaseLoginMutation.isPending ? "Connecting..." : (
              <>
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google Sign-In
              </>
            )}
          </Button>

        </form>
      </motion.div>
    </div>
  );
}
