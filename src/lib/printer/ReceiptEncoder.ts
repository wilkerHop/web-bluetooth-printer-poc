export class ReceiptEncoder {
  private buffer: number[] = [];

  constructor() {
    this.initialize();
  }

  /**
   * Initialize printer (ESC @)
   */
  initialize(): this {
    this.buffer.push(0x1b, 0x40);
    return this;
  }

  /**
   * Append text to the buffer.
   * Handles basic ASCII conversion.
   */
  text(str: string): this {
    for (let i = 0; i < str.length; i++) {
        // Simple ASCII conversion. For UTF-8, more complex encoding is needed if printer supports it.
        // Most basic thermal printers support PC437 or similar code pages.
        // We'll strip high bits for safety in this basic implementation or assume 8-bit clean.
        const code = str.charCodeAt(i);
        // If code > 255, it might be ignored or print garbage on basic printers without specific codepage setup.
        this.buffer.push(code > 255 ? 0x3f : code); // Identify non-ascii as '?'
    }
    return this;
  }

  /**
   * Set text alignment (ESC a n)
   * 0 or 48: Left
   * 1 or 49: Center
   * 2 or 50: Right
   */
  align(mode: "left" | "center" | "right"): this {
    let n = 0;
    if (mode === "center") n = 1;
    if (mode === "right") n = 2;
    this.buffer.push(0x1b, 0x61, n);
    return this;
  }

  /**
   * Toggle bold mode (ESC E n)
   */
  bold(isActive: boolean): this {
    this.buffer.push(0x1b, 0x45, isActive ? 1 : 0);
    return this;
  }

  /**
   * Cut paper (GS V A 0)
   */
  cut(): this {
    this.buffer.push(0x1d, 0x56, 0x41, 0x00);
    return this;
  }

  /**
   * Add newlines
   */
  newline(count = 1): this {
    for(let i=0; i<count; i++) {
        this.buffer.push(0x0a);
    }
    return this;
  }

  /**
   * Return the final Uint8Array for transmission.
   */
  encode(): Uint8Array {
    return new Uint8Array(this.buffer);
  }
}
