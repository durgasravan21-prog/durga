import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Music, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function OtpVerificationPage() {
  const [location, setLocation] = useLocation();
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    // Extract email from query param if available
    const searchParams = new URLSearchParams(window.location.search);
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    }
  }, []);

  const verifyMutation = trpc.auth.verifyOtp.useMutation({
    onSuccess: () => {
      toast.success("Email verified successfully! You are now logged in.");
      // Redirect to dashboard (hard reload might be needed to trigger auth context refresh)
      window.location.href = "/dashboard";
    },
    onError: (err) => {
      toast.error(err.message || "Verification failed");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Email is missing. Please restart verification.");
      return;
    }
    verifyMutation.mutate({
      email,
      otp,
    });
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center py-12">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-sm space-y-8 px-4"
      >
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center gap-3 mb-4 group">
            <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>
          </Link>
          <h2 className="text-3xl font-bold tracking-tight text-white font-mono uppercase">
            Verify Email
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Enter the 6-digit code sent to <br />
            <span className="text-purple-400 font-medium">{email || "your email"}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-xl">
          <div className="space-y-2">
            <Input
              name="otp"
              placeholder="000000"
              className="bg-black/50 border-white/10 text-white text-center text-2xl tracking-widest h-14 font-mono"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          <Button
            type="submit"
            className="w-full btn-neon h-12 text-md"
            disabled={verifyMutation.isPending || otp.length !== 6}
          >
            {verifyMutation.isPending ? "Verifying..." : "Verify OTP"}
          </Button>

          <p className="text-center text-sm text-gray-400">
            Check the server console for the OTP code (Development mode)
          </p>
        </form>
      </motion.div>
    </div>
  );
}
