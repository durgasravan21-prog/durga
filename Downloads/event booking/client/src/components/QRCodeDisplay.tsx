import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface QRCodeDisplayProps {
  data: string;
  size?: number;
  label?: string;
}

export default function QRCodeDisplay({ data, size = 256, label }: QRCodeDisplayProps) {
  const [qrUrl, setQrUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!data) return;
    setLoading(true);
    QRCode.toDataURL(data, {
      width: size,
      margin: 2,
      color: {
        dark: "#a855f7",
        light: "#000000",
      },
      errorCorrectionLevel: "H",
    })
      .then((url) => {
        setQrUrl(url);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [data, size]);

  const handleDownload = () => {
    if (!qrUrl) return;
    const link = document.createElement("a");
    link.download = `ticket-qr-${Date.now()}.png`;
    link.href = qrUrl;
    link.click();
  };

  if (loading) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border-2 border-purple-500/30 bg-black animate-pulse"
        style={{ width: size, height: size }}
      >
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-xl border-2 border-purple-500/30 p-3 bg-black shadow-[0_0_20px_rgba(168,85,247,0.2)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-shadow">
        {qrUrl ? (
          <img src={qrUrl} alt="QR Code" width={size} height={size} className="rounded-lg" />
        ) : (
          <div
            className="flex items-center justify-center text-gray-500 text-sm"
            style={{ width: size, height: size }}
          >
            Failed to generate QR
          </div>
        )}
      </div>
      {label && <p className="text-xs text-gray-400 text-center">{label}</p>}
      {qrUrl && (
        <Button onClick={handleDownload} className="btn-neon-outline text-xs flex items-center gap-1.5 px-4 py-1.5">
          <Download className="h-3.5 w-3.5" />
          Download QR
        </Button>
      )}
    </div>
  );
}
