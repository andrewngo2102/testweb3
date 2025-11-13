import React from "react";
import "../../assets/styles/OtpTermsModal.css";

const OtpTermsModal = ({ show, onClose }) => {
  if (!show) return null;

  return (
    <div className="otp-modal-overlay">
      <div className="otp-modal-content">
        <button className="otp-modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="otp-modal-title">
          Terms and Conditions of OTP Usage
        </h2>
        <div className="otp-modal-body">
          <p>
            <strong>1. Purpose of the OTP:</strong> The One-Time Passcode (OTP)
            is generated to verify the identity of the user during payment
            transactions and account authentication. Each code is uniquely
            associated with your personal account and intended for secure use.
          </p>
          <p>
            <strong>2. Responsibility for Security:</strong> Users bear full
            responsibility for the safeguarding and confidentiality of their
            OTP. Under no circumstances should this code be disclosed to any
            third party. The system shall presume that any action executed using
            the OTP has been authorised by the account holder.
          </p>
          <p>
            <strong>3. Loss or Forgetting of OTP:</strong> In the event that you
            misplace or forget your OTP, you are required to contact the support
            department for reissuance. The reissuing process may necessitate
            identity verification and is subject to limitations regarding
            frequency.
          </p>
          <p>
            <strong>4. Validity of Use:</strong> The OTP may remain valid for
            multiple transactions, depending on the prevailing security policy.
            Each code is issued uniquely and does not automatically expire after
            a single session unless otherwise stated.
          </p>
          <p>
            <strong>5. User Consent:</strong> By proceeding to generate an OTP,
            you thereby confirm that:
          </p>
          <ul>
            <li>
              You have read, understood, and fully accept the aforementioned
              terms and conditions.
            </li>
            <li>
              You assume complete responsibility for the appropriate usage and
              secure handling of the OTP.
            </li>
            <li>
              Any breach or misuse shall be deemed the sole liability of the
              user.
            </li>
          </ul>
        </div>
        <div style={{ textAlign: "center" }}>
          <button className="otp-modal-agree-btn" onClick={onClose}>
            I have read and agree
          </button>
        </div>
      </div>
    </div>
  );
};

export default OtpTermsModal;