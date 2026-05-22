import QRCode from "qrcode";

/**
 * Generate QR code for a certificate
 * Returns base64 encoded PNG string
 */
export async function generateQRCode(certificateNumber: string, baseUrl: string): Promise<string> {
  try {
    // Create the URL that will be encoded in the QR code
    const certificateUrl = `${baseUrl}/certificate/${certificateNumber}`;

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(certificateUrl, {
      errorCorrectionLevel: "H",
      type: "image/png",
      margin: 1,
      width: 300,
    });

    return qrCodeDataUrl;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw new Error("Failed to generate QR code");
  }
}

/**
 * Generate QR code as SVG string
 */
export async function generateQRCodeSVG(certificateNumber: string, baseUrl: string): Promise<string> {
  try {
    const certificateUrl = `${baseUrl}/certificate/${certificateNumber}`;

    const qrCodeSvg = await QRCode.toString(certificateUrl, {
      type: "svg",
      margin: 1,
      width: 300,
    });

    return qrCodeSvg;
  } catch (error) {
    console.error("Error generating QR code SVG:", error);
    throw new Error("Failed to generate QR code SVG");
  }
}

/**
 * Generate QR code as PNG buffer
 */
export async function generateQRCodeBuffer(certificateNumber: string, baseUrl: string): Promise<Buffer> {
  try {
    const certificateUrl = `${baseUrl}/certificate/${certificateNumber}`;

    const qrCodeBuffer = await QRCode.toBuffer(certificateUrl, {
      type: "png",
      margin: 1,
      width: 300,
    });

    return qrCodeBuffer;
  } catch (error) {
    console.error("Error generating QR code buffer:", error);
    throw new Error("Failed to generate QR code buffer");
  }
}
