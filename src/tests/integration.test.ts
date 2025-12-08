import { BluetoothManager } from '@/lib/bluetooth/BluetoothManager';
import { ReceiptEncoder } from '@/lib/printer/ReceiptEncoder';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockBluetooth, mockCharacteristic, resetBluetoothMocks } from './mocks/web-bluetooth';

describe('Bluetooth Printer Integration', () => {
  beforeEach(() => {
    resetBluetoothMocks();
  });

  it('should encode data and send it via bluetooth in chunks', async () => {
    // 1. Encode Data
    const encoder = new ReceiptEncoder();
    encoder.text('123456789012345678901234567890'); // 30 chars
    const data = encoder.encode();
    
    // 30 chars + 2 bytes init (1B 40) = 32 bytes
    expect(data.length).toBeGreaterThan(20);

    // 2. Connect
    const manager = new BluetoothManager();
    await manager.connect();
    
    expect(mockBluetooth.requestDevice).toHaveBeenCalled();

    // 3. Print
    await manager.print(data);

    // 4. Verify Chunking (MTU 20)
    // 32 bytes should be sent in 2 chunks: 20 bytes and 12 bytes
    expect(mockCharacteristic.writeValue).toHaveBeenCalledTimes(2);
    
    // Verify first chunk size
    const firstCallArgs = mockCharacteristic.writeValue.mock.calls[0][0];
    expect(firstCallArgs.byteLength).toBe(20);

    // Verify second chunk size
    const secondCallArgs = mockCharacteristic.writeValue.mock.calls[1][0];
    expect(firstCallArgs.byteLength + secondCallArgs.byteLength).toBe(data.length);
  });
});
