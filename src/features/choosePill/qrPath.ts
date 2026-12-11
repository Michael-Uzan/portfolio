import QRCode from 'qrcode';

/** QR code as one SVG path (a unit square per dark module) and its side length in modules. */
export function qrPath(text: string): { size: number; d: string } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const squares: string[] = [];
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) {
        squares.push(`M${col} ${row}h1v1h-1z`);
      }
    }
  }

  return { size: modules.size, d: squares.join('') };
}
