// From the MIT-licensed npm package qrcode-generator 2.0.4, copied in so there is nothing extra to install.
interface QRCode {
  addData(data: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
}
declare const qrcode: { (type: number, level: 'L' | 'M' | 'Q' | 'H'): QRCode; stringToBytes: (s: string) => number[] };
export default qrcode;
