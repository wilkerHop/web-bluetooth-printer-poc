
export class BluetoothManager {
  private device: BluetoothDevice | null = null;
  private characteristic: BluetoothRemoteGATTCharacteristic | null = null;

  // Standard UUIDs for generic thermal printers (like KP-1025/MTP-II)
  private readonly SERVICE_UUID = "000018f0-0000-1000-8000-00805f9b34fb";
  private readonly CHARACTERISTIC_UUID = "00002af1-0000-1000-8000-00805f9b34fb";

  /**
   * Connect to a Bluetooth Printer
   */
  async connect(): Promise<void> {
    if (!navigator.bluetooth) {
      throw new Error("Web Bluetooth API not available");
    }

    try {
      this.device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [this.SERVICE_UUID] }],
        optionalServices: [this.SERVICE_UUID],
      });

      if (!this.device.gatt) {
        throw new Error("Device does not support GATT");
      }

      const server = await this.device.gatt.connect();
      const service = await server.getPrimaryService(this.SERVICE_UUID);
      this.characteristic = await service.getCharacteristic(this.CHARACTERISTIC_UUID);
      
      console.log("Connected to printer:", this.device.name);
    } catch (error) {
      console.error("Connection failed", error);
      this.disconnect();
      throw error;
    }
  }

  /**
   * Disconnect from the printer
   */
  disconnect(): void {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.characteristic = null;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return !!(this.device?.gatt?.connected && this.characteristic);
  }

  /**
   * Send data to the printer with chunking to respect MTU
   */
  async print(data: Uint8Array): Promise<void> {
    if (!this.characteristic) {
        throw new Error("Not connected to a printer");
    }

    const CHUNK_SIZE = 20; // Safe MTU limit
    
    for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        const chunk = data.slice(i, i + CHUNK_SIZE);
        await this.characteristic.writeValue(chunk);
    }
  }
}
