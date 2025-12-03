"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Download, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import QRCode from "react-qr-code";
import { useRef } from "react";

interface ProfileShareProps {
    profileUrl: string;
    username: string;
}

export default function ProfileShare({ profileUrl, username }: ProfileShareProps) {
    const { toast } = useToast();
    const qrRef = useRef<HTMLDivElement>(null);

    const copyToClipboard = async () => {
        try {
            if (!profileUrl) {
                toast("No URL to copy", "error");
                return;
            }
            await navigator.clipboard.writeText(profileUrl);
            toast("Link copied to clipboard", "success");
        } catch (error) {
            console.error("Failed to copy:", error);
            toast("Failed to copy link", "error");
        }
    };

    const downloadQRCode = () => {
        try {
            const svg = qrRef.current?.querySelector("svg");
            if (!svg) {
                toast("QR Code not found", "error");
                return;
            }

            const svgData = new XMLSerializer().serializeToString(svg);
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            if (!ctx) {
                toast("Canvas not supported", "error");
                return;
            }

            const img = new Image();
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                const pngFile = canvas.toDataURL("image/png");
                const downloadLink = document.createElement("a");
                downloadLink.download = `${username || 'profile'}-qrcode.png`;
                downloadLink.href = pngFile;
                downloadLink.click();
                toast("QR Code downloaded", "success");
            };

            img.onerror = () => {
                console.error("Failed to load QR code image");
                toast("Failed to download QR code", "error");
            };

            img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
        } catch (error) {
            console.error("Failed to download QR code:", error);
            toast("Failed to download QR code", "error");
        }
    };

    return (
        <Card className="shadow-lg bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                    <Share2 className="w-5 h-5" />
                    Share Your Profile
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Link Section */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Your Unique Link</label>
                    <div className="flex flex-col md:flex-row gap-3">
                        <input
                            type="text"
                            value={profileUrl}
                            readOnly
                            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Button
                            onClick={copyToClipboard}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                        </Button>
                    </div>
                </div>

                {/* QR Code Section */}
                <div className="flex flex-col items-center space-y-4 pt-4 border-t border-gray-700">
                    <label className="text-sm font-medium text-gray-300">QR Code</label>
                    <div className="p-4 bg-white border border-gray-600 rounded-xl shadow-sm" ref={qrRef}>
                        <QRCode
                            value={profileUrl}
                            size={150}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                        />
                    </div>
                    <Button variant="outline" onClick={downloadQRCode} className="w-full md:w-auto bg-gray-700 text-white border-gray-600 hover:bg-gray-600">
                        <Download className="w-4 h-4 mr-2" />
                        Download QR Code
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
