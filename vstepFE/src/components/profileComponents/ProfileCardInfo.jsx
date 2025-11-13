import React from "react";

const ProfileCardInfo = ({ card }) => {
  return (
    <section
      className="bg-white shadow rounded-2xl p-6"
      aria-label="User card transaction history">
      <h2 className="text-xl font-semibold mb-4">📜 Transaction History</h2>
    </section>
  );
};

export default ProfileCardInfo;
