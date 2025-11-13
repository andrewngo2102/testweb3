import React from "react";

import "../../assets/styles/Footer.css";

const Footer = () => {
  return (
    <footer className="web3-footer">
      <div className="footer-left">
        <p>
          Built as part of a graduation project under the supervision of{" "}
          <strong>Dr. Trần Việt Hùng</strong>.
        </p>
        <p>
          © {new Date().getFullYear()} VSTEP Identity Protocol —{" "}
          <a
            href="https://etherscan.io/address/0xyoursmartcontract"
            target="_blank"
            rel="noopener noreferrer">
            Smart Contract
          </a>
        </p>
      </div>

      <div className="footer-right"></div>
    </footer>
  );
};

export default Footer;
