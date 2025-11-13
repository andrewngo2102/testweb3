import React from "react";

export const formatAmount = (amount) =>
  typeof amount === "number"
    ? amount.toLocaleString("vi-VN", {
        style: "currency",
        currency: "VND",
      })
    : "0 đ";

const ProfileHeader = ({ user }) => {
  const truncateWallet = (addr) =>
    addr ? addr.slice(0, 6) + "..." + addr.slice(-4) : "Not connected";

  return (
    <div className="profile-header-box">
      <h2 className="text-2xl font-semibold text-sky-200 mb-4">
        🧬 Web3 Identity
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-white text-sm">
        <p>
          <strong>User ID:</strong> {user?.user_id || "N/A"}
        </p>
        <p>
          <strong>Wallet:</strong> {truncateWallet(user?.card_id)}
        </p>
        <p>
          <strong>Balance:</strong> {formatAmount(user?.balance)}
        </p>
        <p>
          <strong>Remaining Attempts:</strong> {user?.remaining_attempts}
        </p>
        <p>
          <strong>ENS:</strong> {user?.ens || "Not linked"}
        </p>
        <p>
          <strong>Status:</strong>{" "}
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${
              user?.status === "active"
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-700"
            }`}>
            {user?.status || "Unknown"}
          </span>
        </p>
        <p className="col-span-2">
          <strong>Joined:</strong>{" "}
          {user?.created_at
            ? new Date(user.created_at).toLocaleString()
            : "N/A"}
        </p>
      </div>
    </div>
  );
};

export default ProfileHeader;
