"use client";

import { useBluetoothSupport } from "@/hooks/useBluetoothSupport";
import { BluetoothManager } from "@/lib/bluetooth/BluetoothManager";
import { ReceiptEncoder } from "@/lib/printer/ReceiptEncoder";
import { useRef, useState } from "react";

export default function Home() {
  const { isSupported, requiresBluefy } = useBluetoothSupport();
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("Hello World\nThis is a test receipt.\n\n\n");
  
  // Use a ref to persist the manager instance across renders
  const btManager = useRef(new BluetoothManager());

  const handleConnect = async () => {
    setError(null);
    try {
      await btManager.current.connect();
      setIsConnected(true);
    } catch (err) {
      console.error(err);
      let message = err instanceof Error ? err.message : String(err);
      
      if (message.includes("globally disabled")) {
        message = "Bluetooth is disabled in your browser settings. Please check chrome://settings/content/bluetooth or generic browser permissions.";
      }
      
      setError(message || "Failed to connect");
      setIsConnected(false);
    }
  };

  const handleDisconnect = () => {
    btManager.current.disconnect();
    setIsConnected(false);
  };

  const handlePrint = async () => {
    try {
      const encoder = new ReceiptEncoder();
      
      encoder
        .initialize()
        .align("center")
        .bold(true)
        .text("POC Printer")
        .newline()
        .bold(false)
        .align("left")
        .text(text)
        .newline(3)
        .cut();

      const data = encoder.encode();
      await btManager.current.print(data);
      alert("Printed successfully!");
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to print");
    }
  };

  if (requiresBluefy) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-gray-50">
        <h1 className="text-2xl font-bold text-red-600 mb-4">iOS Bluetooth Restriction</h1>
        <p className="mb-6 text-gray-700">
          Safari on iOS does not support Web Bluetooth. Please use the <strong>Bluefy</strong> browser.
        </p>
        <a 
          href="https://apps.apple.com/us/app/bluefy-web-ble-browser/id1492822055"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition"
        >
          Download Bluefy on App Store
        </a>
      </div>
    );
  }

  if (!isSupported) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
        <h1 className="text-xl font-bold text-gray-800">Web Bluetooth Not Supported</h1>
        <p className="text-gray-600">Your browser does not support the Web Bluetooth API.</p>
      </div>
    );
  }

  return (
    <main className="flex flex-col items-center min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <h1 className="text-3xl font-bold mb-8">Thermal Printer PoC</h1>

      {error && (
        <div className="w-full max-w-md p-4 mb-4 bg-red-100 text-red-700 rounded-md border border-red-200">
          Error: {error}
        </div>
      )}

      {!isConnected ? (
        <button
          onClick={handleConnect}
          className="px-8 py-4 bg-black text-white rounded-full text-lg hover:bg-gray-800 transition shadow-lg"
        >
          Connect Bluetooth Printer
        </button>
      ) : (
        <div className="w-full max-w-md flex flex-col gap-4">
           <div className="p-4 bg-green-50 text-green-700 rounded-md border border-green-200 text-center">
            Connected to Printer
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-32 p-4 border rounded-lg focus:ring-2 focus:ring-black outline-none resize-none"
            placeholder="Enter text to print..."
          />

          <div className="flex gap-4">
            <button
              onClick={handleDisconnect}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
            >
              Disconnect
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold"
            >
              Print Receipt
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
