"use client";

import { useEffect, useState } from "react";

interface BluetoothState {
  isSupported: boolean;
  isIOS: boolean;
  requiresBluefy: boolean;
}

export function useBluetoothSupport(): BluetoothState {
  const [state, setState] = useState<BluetoothState>({
    isSupported: false,
    isIOS: false,
    requiresBluefy: false,
  });

  useEffect(() => {
    const isClient = typeof window !== "undefined";
    if (!isClient) return;

    const nav = window.navigator as Navigator & { bluetooth?: Bluetooth };
    const ua = window.navigator.userAgent;
    
    // Simple iOS detection
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    
    // Check if Web Bluetooth API is present
    const hasBluetooth = !!nav.bluetooth;

    // IOS strategy: If iOS and no bluetooth, we likely need Bluefy. 
    // If we are in Bluefy, nav.bluetooth should be defined (Bluefy injects it).
    const requiresBluefy = isIOS && !hasBluetooth;

    const newState = {
      isSupported: hasBluetooth,
      isIOS,
      requiresBluefy,
    };
    
    // Defer update to avoid synchronous render warning
    const t = setTimeout(() => setState(newState), 0);
    return () => clearTimeout(t);
  }, []);

  return state;
}
