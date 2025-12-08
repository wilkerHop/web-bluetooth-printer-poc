import { vi } from 'vitest';

export const mockCharacteristic = {
  writeValue: vi.fn().mockResolvedValue(undefined),
};

export const mockGattServer = {
  connect: vi.fn().mockResolvedValue({
    getPrimaryService: vi.fn().mockResolvedValue({
      getCharacteristic: vi.fn().mockResolvedValue(mockCharacteristic),
    }),
  }),
  disconnect: vi.fn(),
  connected: true,
};

export const mockDevice = {
  gatt: mockGattServer,
  name: "Mock Printer",
};

export const mockBluetooth = {
  requestDevice: vi.fn().mockResolvedValue(mockDevice),
};

// Reset mocks helper
export function resetBluetoothMocks() {
  vi.clearAllMocks();
}
