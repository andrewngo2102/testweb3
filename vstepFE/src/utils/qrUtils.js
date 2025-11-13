import { Html5Qrcode } from "html5-qrcode";

let html5QrCodeInstance = null;

/**
 * Initiates the QR code scanning process using the device's camera.
 * @param {Function} onScan - Callback to be invoked upon successful QR code detection.
 */
export const startQRScanner = async (onScan) => {
  const qrCodeSuccessCallback = async (decodedText, decodedResult) => {
    try {
      await html5QrCodeInstance.stop(); // Stop after scanning
      onScan(decodedText);
    } catch (stopErr) {
      console.error("❌ Error stopping QR scanner:", stopErr);
    }
  };

  try {
    const cameras = await Html5Qrcode.getCameras();

    if (!cameras || cameras.length === 0) {
      throw new Error("🚫 No camera found on the device.");
    }

    const backCamera =
      cameras.find((c) => c.label.toLowerCase().includes("back")) || cameras[0];

    const config = {
      fps: 30,
      aspectRatio: 1.0,
      experimentalFeatures: {
        useBarCodeDetectorIfSupported: true,
      },
      videoConstraints: {
        facingMode: "environment",
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    };

    html5QrCodeInstance = new Html5Qrcode("qr-reader");

    await html5QrCodeInstance.start(
      backCamera.id,
      config,
      qrCodeSuccessCallback
    );
  } catch (error) {
    console.error("🚨 Error starting camera:", error.message || error);
  }
};

/**
 * Stops the scanner manually (if needed)
 */
export const stopQRScanner = async () => {
  if (html5QrCodeInstance && html5QrCodeInstance.getState() === 2) {
    try {
      await html5QrCodeInstance.stop();
      await html5QrCodeInstance.clear();
    } catch (err) {
      console.error("⚠️ Error stopping scanner:", err);
    }
  }
};

/**
 * Decode QR image file in browser, then send decoded content to server
 * @param {File} file - QR code image file
 * @param {Function} onSuccess
 * @param {Function} onError
 */
export const uploadQRImageFile = async (file, onSuccess, onError) => {
  try {
    const qrScanner = new Html5Qrcode("qr-reader");
    const decodedText = await qrScanner.scanFile(file, true);

    let parsedData;
    try {
      parsedData = JSON.parse(decodedText);
    } catch (e) {
      return onError("QR code does not contain valid JSON.");
    }

    onSuccess(parsedData);
  } catch (err) {
    console.error("❌ Decode QR error:", err);
    onError("Unable to read QR code from image.");
  }
};