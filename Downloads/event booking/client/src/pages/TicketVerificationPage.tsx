import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import {
  Music, Camera, CameraOff, ScanLine, CheckCircle, XCircle,
  AlertTriangle, Search, ArrowLeft, Ticket, User, Clock,
  Calendar, MapPin, Download
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { QRScanner } from "@/components/QRScanner";

interface VerificationResult {
  success: boolean;
  ticket?: any;
  participant?: any;
  event?: any;
  message?: string;
}

export default function TicketVerificationPage() {
  const [, setLocation] = useLocation();
  const [manualCode, setManualCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const { data: todayScans, refetch: refetchScans } = trpc.tickets.getTodayScans.useQuery();

  const verifyMutation = trpc.tickets.markAsUsed.useMutation({
    onSuccess: () => {
      const res: VerificationResult = {
        success: true,
        message: "Ticket verified and marked as used!",
      };
      setResult(res);
      refetchScans();
      toast.success("✅ Ticket verified!");
    },
    onError: (error: { message?: string }) => {
      const res: VerificationResult = {
        success: false,
        message: error.message || "Invalid ticket",
      };
      setResult(res);
      refetchScans();
      toast.error("❌ " + (error.message || "Invalid ticket"));
    },
  });

  const handleScan = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      const ticketId = parsed.ticketId || data;
      setManualCode(ticketId);
      setResult(null);
      verifyMutation.mutate({ ticketId, scannerName: "Admin Scanner" });
    } catch {
      setManualCode(data);
      setResult(null);
      verifyMutation.mutate({ ticketId: data, scannerName: "Admin Scanner" });
    }
  };

  const handleManualVerify = () => {
    if (!manualCode.trim()) {
      toast.error("Please enter a ticket code");
      return;
    }
    setResult(null);
    verifyMutation.mutate({ ticketId: manualCode.trim(), scannerName: "Admin Scanner" });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <button onClick={() => setLocation("/admin")} className="hover:text-purple-400 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <Music className="h-6 w-6 text-purple-400" />
              <span className="text-xl font-bold neon-glow">PULSE Verify</span>
            </div>
          </div>
          <span className="text-xs text-gray-400">{todayScans?.length || 0} scanned today</span>
        </div>
      </nav>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-2 max-w-5xl mx-auto">
          {/* Left: Scanner */}
          <div className="space-y-6">
            {/* Camera View */}
            <div className="card-neon">
              <h2 className="mb-4 text-2xl font-bold neon-glow flex items-center gap-2">
                <ScanLine className="h-5 w-5" />
                QR Scanner
              </h2>

              {/* Camera Box */}
              <div className="relative rounded-xl overflow-hidden bg-gray-900 mb-4 p-2">
                <QRScanner onScan={handleScan} isScanning={verifyMutation.isPending} />
              </div>
            </div>

            {/* Manual Entry */}
            <div className="card-neon">
              <h3 className="mb-3 text-sm font-semibold text-gray-300">Manual Verification</h3>
              <div className="flex gap-2">
                <Input
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter QR code or ticket ID..."
                  className="bg-white/5 border-purple-500/20 flex-1"
                  onKeyDown={(e) => e.key === "Enter" && handleManualVerify()}
                />
                <Button
                  onClick={handleManualVerify}
                  disabled={verifyMutation.isPending}
                  className="btn-neon flex items-center gap-2"
                >
                  {verifyMutation.isPending ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Verify
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Results & History */}
          <div className="space-y-6">
            {/* Result */}
            <AnimatePresence mode="wait">
              {result && (
                <motion.div
                  key={result.success ? "success" : "fail"}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`card-neon border-2 ${
                    result.success ? "border-green-500/50" : "border-red-500/50"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    {result.success ? (
                      <CheckCircle className="h-8 w-8 text-green-400" />
                    ) : (
                      <XCircle className="h-8 w-8 text-red-400" />
                    )}
                    <div>
                      <h3 className={`text-lg font-bold ${result.success ? "text-green-400" : "text-red-400"}`}>
                        {result.success ? "ENTRY APPROVED" : "ENTRY DENIED"}
                      </h3>
                      <p className="text-sm text-gray-400">{result.message}</p>
                    </div>
                  </div>

                  {result.success && result.participant && (
                    <div className="space-y-3 pt-4 border-t border-purple-500/20">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-purple-400" />
                        <div>
                          <p className="font-semibold">{result.participant.fullName}</p>
                          <p className="text-xs text-gray-400">{result.participant.email}</p>
                        </div>
                      </div>
                      {result.event && (
                        <div className="flex items-center gap-3">
                          <Music className="h-5 w-5 text-purple-400" />
                          <div>
                            <p className="text-sm font-medium">{result.event.name}</p>
                            <p className="text-xs text-gray-400">
                              {new Date(result.event.date).toLocaleDateString()} · {result.event.venue}
                            </p>
                          </div>
                        </div>
                      )}
                      {result.ticket && (
                        <div className="flex items-center gap-3">
                          <Ticket className="h-5 w-5 text-purple-400" />
                          <p className="text-sm font-mono text-purple-400">{result.ticket.ticketId}</p>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scan History */}
            <div className="card-neon">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-purple-400" />
                  Scan History
                </h3>
                {todayScans && todayScans.length > 0 && (
                  <Button
                    onClick={() => {
                      const csvRows = ["Scan Time,Ticket ID,Participant,Event,Status"];
                      todayScans.forEach((scan: any) => {
                        csvRows.push(`${new Date(scan.scannedAt).toLocaleString()},${scan.ticketCode},"${scan.participantName}","${scan.eventName}",${scan.status}`);
                      });
                      const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `scan-history-${new Date().toISOString().split("T")[0]}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    variant="outline"
                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 h-8 text-xs"
                  >
                    <Download className="w-3 h-3 mr-1" /> Download
                  </Button>
                )}
              </div>
              
              {todayScans && todayScans.length > 0 ? (
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {todayScans.map((scan: any) => (
                    <div
                      key={scan.id}
                      className="flex items-center gap-3 glass rounded-lg px-3 py-2"
                    >
                      {scan.status === "valid" ? (
                        <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {scan.participantName} - {scan.ticketCode}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(scan.scannedAt).toLocaleTimeString()} · {scan.eventName}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        scan.status === "valid" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                      }`}>
                        {scan.status === "valid" ? "OK" : "FAIL"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ScanLine className="mx-auto mb-3 h-10 w-10 text-purple-400/30" />
                  <p className="text-sm text-gray-500">No scans today</p>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            {todayScans && todayScans.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                <div className="card-neon text-center py-3">
                  <p className="text-2xl font-bold text-purple-400">{todayScans.length}</p>
                  <p className="text-xs text-gray-400">Total Scans</p>
                </div>
                <div className="card-neon text-center py-3">
                  <p className="text-2xl font-bold text-green-400">
                    {todayScans.filter((s: any) => s.status === "valid").length}
                  </p>
                  <p className="text-xs text-gray-400">Valid Entries</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
