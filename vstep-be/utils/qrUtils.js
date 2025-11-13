const Jimp = require("jimp"); // ✅ KHÔNG dùng Jimp.default
const qrCodeReader = require("qrcode-reader");

exports.decodeQRCode = async (imageBuffer) => {
  try {
    const image = await Jimp.read(imageBuffer); // ✅ Chỉ dùng Jimp.read, không có default
    const qr = new qrCodeReader();

    return new Promise((resolve, reject) => {
      qr.callback = (err, value) => {
        if (err) reject(err);
        else resolve(value ? value.result : null);
      };
      qr.decode(image.bitmap);
    });
  } catch (error) {
    console.error("QR Code Decode Error:", error);
    return null;
  }
};
