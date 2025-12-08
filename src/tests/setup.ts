import { mockBluetooth } from './mocks/web-bluetooth';

// Mock Navigator.bluetooth
Object.defineProperty(navigator, 'bluetooth', {
  value: mockBluetooth,
  writable: true,
});

// Polyfill TextEncoder/TextDecoder if missing
// JSDOM usually handles this, and our code uses manual ASCII encoding for now.

