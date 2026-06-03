import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { Camera, Upload } from "lucide-react";
import { toast } from "sonner";

interface QRScannerProps {
  onScan: (data: string) => void;
  isScanning: boolean;
}

export function QRScanner({ onScan, isScanning }: QRScannerProps) {
  const [active, setActive] = useState(true);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  
  useEffect(() => {
    if (!active) return;
    
    let isMounted = true;
    
    const init = async () => {
      if (!document.getElementById("qr-reader")) return;
      if (!isMounted) return;
      
      try {
        if (!scannerRef.current) {
          scannerRef.current = new Html5Qrcode("qr-reader");
        }
        
        await scannerRef.current.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText: string) => {
            if (!isScanning) {
              onScan(decodedText);
              setActive(false);
              setTimeout(() => setActive(true), 2000);
            }
          },
          (error: any) => {}
        );
      } catch (err) {
        console.error("Camera start error:", err);
      }
    };
    
    const timer = setTimeout(init, 200);
    
    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, [active, onScan, isScanning]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      try {
        const qrInstance = new Html5Qrcode("qr-reader");
        const result = await qrInstance.scanFile(file, true);
        onScan(result);
        toast.success("QR code decoded successfully!");
      } catch (err) {
        toast.error("Could not find a valid QR code in this image.");
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-black/50 rounded-lg overflow-hidden border-2 border-purple-500/30 relative">
        <div id="qr-reader" className="w-full min-h-[300px] flex items-center justify-center">
          {!active && (
             <p className="text-gray-400">Camera paused</p>
          )}
        </div>
      </div>
      
      <div className="flex justify-center gap-4 flex-wrap">
        <label className="cursor-pointer flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          <Camera className="h-4 w-4" />
          Take Photo
          <input type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
        </label>
        
        <label className="cursor-pointer flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium shadow-[0_0_15px_rgba(168,85,247,0.3)]">
          <Upload className="h-4 w-4" />
          Upload Image
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
        </label>
        
        {!active && (
          <button onClick={() => setActive(true)} className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium shadow-[0_0_15px_rgba(75,85,99,0.3)]">
            <Camera className="h-4 w-4" />
            Live Scan
          </button>
        )}
      </div>
      
      <p className="text-sm text-gray-400 text-center">
        Position the QR code within the frame, or upload a screenshot from your gallery.
      </p>
    </div>
  );
}
