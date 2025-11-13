import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaChalkboardTeacher,
  FaTrophy,
  FaBook,
  FaSpellCheck,
  FaGraduationCap,
  FaPencilAlt,
  FaCreditCard,
  FaWallet,
  FaCog,
  FaFileContract,
  FaKey,
} from "react-icons/fa";
import LogoutButton from "../LogoutButton"; // Ensure this path is correct

const AccountIcon = ({ isLoggedIn }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dropdownToggleRef = useRef(null);
  const settingsRef = useRef(null);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        dropdownToggleRef.current &&
        !dropdownToggleRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  useEffect(() => {
    if (!isSettingsOpen) return;

    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setIsSettingsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSettingsOpen]);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  if (!isLoggedIn) return null;

  return (
    <li className="dropdown">
      <button
        className="dropdown-toggle user-toggle"
        onClick={toggleDropdown}
        aria-haspopup="true"
        aria-expanded={isDropdownOpen}
        ref={dropdownToggleRef}
      >
        <FaUser className="icon" />
      </button>
      <ul
        className={`dropdown-menu ${isDropdownOpen ? "show" : ""}`}
        ref={dropdownRef}
      >
        <li>
          <Link to="/profile-checkbox" className="menu-item">
            <FaUser /> Profile
          </Link>
        </li>
        <li>
          <Link to="/become-elite" className="menu-item">
            <FaChalkboardTeacher /> Become an Elite Member
          </Link>
        </li>
        <li>
          <Link to="/leader-board" className="menu-item">
            <FaTrophy /> Leaderboard
          </Link>
        </li>
        <li>
          <Link to="/checkbox-component" className="menu-item">
            <FaBook /> Submit Practice
          </Link>
        </li>
        <li>
          <Link to="/vocabulary" className="menu-item">
            <FaSpellCheck /> Vocabulary
          </Link>
        </li>
        <li>
          <Link to="/practice" className="menu-item">
            <FaGraduationCap /> Practice
          </Link>
        </li>
        <li>
          <Link to="/writing" className="menu-item">
            <FaPencilAlt /> Writing Essay
          </Link>
        </li>
        <li>
          <Link to="/payment-checkbox" className="menu-item">
            <FaCreditCard /> Payment
          </Link>
        </li>
        <li>
          <Link to="/recharge" className="menu-item">
            <FaWallet /> Recharge
          </Link>
        </li>
        <li className="relative" ref={settingsRef}>
          <button
            className="menu-item"
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          >
            <FaCog /> Settings
          </button>
          {isSettingsOpen && (
            <ul className={`sub-dropdown ${isSettingsOpen ? "show" : ""}`}>
              <li>
                <Link to="/terms-and-conditions" className="menu-item">
                  <FaFileContract /> Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/otp" className="menu-item">
                  <FaKey /> Generate Digit OTP
                </Link>
              </li>
            </ul>
          )}
        </li>
        <li>
          <LogoutButton className="logout-btn" />
        </li>
      </ul>
    </li>
  );
};

export default AccountIcon;