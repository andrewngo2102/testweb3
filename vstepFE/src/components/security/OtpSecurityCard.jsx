/* eslint-disable no-unused-vars */
// src/components/security/OtpSecurityCard.jsx
import React, { useState } from "react";
import { updateUserOTP } from "@/services/otpService";
import { Input } from "../ui/input"; // nếu chưa có, thay thế bằng <input> thường
import { Button } from "../ui/button"; // nếu chưa có, thay thế bằng <button>

const OtpSecurityCard = ({ user }) => {
  const [showInput, setShowInput] = useState(false);
  const [otp, setOtp] = useState("");
  const [confirmOtp, setConfirmOtp] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const userId = user?._id || user?.user_id; // tuỳ backend
  const hasOTP = !!user?.user_OTP;

  const handleSetupClick = () => setShowInput(true);

  const handleSubmit = async () => {
    if (otp.length !== 6 || confirmOtp.length !== 6) {
      alert("Mã OTP cần đủ 6 chữ số.");
      return;
    }

    if (otp !== confirmOtp) {
      alert("Hai mã OTP không khớp.");
      return;
    }

    try {
      await updateUserOTP(userId, otp);
      setSubmitted(true);
      alert("Lưu OTP thành công.");
    } catch (error) {
      alert("Lỗi gửi OTP. Vui lòng thử lại.");
    }
  };

  // Không hiển thị nếu đã có OTP và không muốn cập nhật
  if (hasOTP && !showInput) return null;

  return (
    <div className="bg-white shadow-md rounded-2xl p-6 mt-6 border border-gray-200">
      <h3 className="text-lg font-semibold mb-4">🔐 Quản lý bảo mật</h3>

      <p className="mb-2">
        Trạng thái OTP:{" "}
        {hasOTP ? (
          <span className="text-green-600 font-medium">✅ Đã thiết lập</span>
        ) : (
          <span className="text-red-500 font-medium">⚠️ Chưa thiết lập</span>
        )}
      </p>

      {!showInput && (
        <Button
          variant="outline"
          onClick={handleSetupClick}
          className="mt-2 hover:bg-gray-100 transition-all">
          {hasOTP ? "🔁 Đổi mã OTP" : "➕ Tạo mã OTP"}
        </Button>
      )}

      {showInput && (
        <div className="mt-4 space-y-3">
          <Input
            type="password"
            placeholder="Nhập mã OTP 6 chữ số"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
          />
          <Input
            type="password"
            placeholder="Xác nhận mã OTP"
            value={confirmOtp}
            onChange={(e) => setConfirmOtp(e.target.value)}
            maxLength={6}
          />
          <Button
            className="w-full bg-black text-white hover:bg-gray-800"
            onClick={handleSubmit}>
            Lưu mã OTP
          </Button>
        </div>
      )}
    </div>
  );
};

export default OtpSecurityCard;
