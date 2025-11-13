import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  FaBars,
  FaChevronDown,
  FaChevronUp,
  FaUser,
  FaChalkboardTeacher,
  FaTrophy,
  FaGraduationCap,
  FaBook,
  FaSpellCheck,
  FaPencilAlt,
  FaWallet,
  FaCreditCard,
  FaCog,
  FaFileContract,
  FaKey,
} from "react-icons/fa";
import LogoutButton from "../LogoutButton";
import NotificationDropdown from "./NotificationDropdown";
import AccountIcon from "./AccountIcon";
import useAuth from "../../hooks/useAuth";
import authService from "../../services/authService";
import {
  getAllNotifications,
  createEliteStatusNotification,
} from "../../services/notificationService";
import "../../assets/styles/Navbar.css";

const NavBar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navLinksRef = useRef(null);
  const { isLoggedIn } = useAuth();

  // Mobile menu states
  const [mobileMenuStates, setMobileMenuStates] = useState({
    account: false,
    learning: false,
    payments: false,
    settings: false,
  });

  // Update notifications on login
  useEffect(() => {
    const updateNotifications = () => {
      if (isLoggedIn) {
        try {
          const user = authService.getUserFromStorage();
          const eliteInfo = {
            is_elite_partner:
              localStorage.getItem("is_elite_partner") === "true",
          };

          if (user && eliteInfo.is_elite_partner) {
            createEliteStatusNotification(user, eliteInfo);
          }

          const data = getAllNotifications();
          const userNotifications = data.filter(
            (n) =>
              n.user_id === user?.user_id ||
              n.elite_id === user?.user_id ||
              n.learner_id === user?.user_id ||
              n.type === "elite" ||
              n.type === "elite_revoked" ||
              n.type === "matching"
          );
          setNotifications(userNotifications);
          setUnreadCount(userNotifications.filter((n) => !n.is_read).length);
        } catch (error) {
          console.error("Error fetching notifications:", error);
          setNotifications([]);
          setUnreadCount(0);
        }
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    };

    updateNotifications();
    window.addEventListener("storage", updateNotifications);

    return () => window.removeEventListener("storage", updateNotifications);
  }, [isLoggedIn]);

  // Handle scroll to add "scrolled" class
  useEffect(() => {
    const handleScroll = () => {
      const navbar = document.querySelector(".navbar");
      if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close hamburger menu on outside click
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleClickOutside = (event) => {
      if (
        navLinksRef.current &&
        !navLinksRef.current.contains(event.target) &&
        !event.target.closest(".hamburger")
      ) {
        setIsMobileMenuOpen(false);
        setMobileMenuStates({
          account: false,
          learning: false,
          payments: false,
          settings: false,
        });
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobileMenuOpen]);

  // Handle resize to close mobile menu
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        setMobileMenuStates({
          account: false,
          learning: false,
          payments: false,
          settings: false,
        });
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobileMenuOpen]);

  // Add/remove menu-open class to body
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleMobileSubmenu = (menuKey) => {
    setMobileMenuStates((prev) => ({
      ...prev,
      [menuKey]: !prev[menuKey],
    }));
  };

  return (
    <header>
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo */}
          <Link className="navbar-brand" to="/">
            <img
              src="https://res.cloudinary.com/dgpbxb8dq/image/upload/v1754375192/Logo_Design_for_TrustLang_Company-removebg-preview_oehhtn.png"
              alt="TrustLang Logo"
              loading="lazy"
              width="98"
              height="98"
            />
          </Link>

          <div className="navbar-actions-desktop">
            {isLoggedIn && (
              <div className="notification-desktop-wrapper">
                <NotificationDropdown
                  isLoggedIn={isLoggedIn}
                  notifications={notifications}
                  setNotifications={setNotifications}
                  unreadCount={unreadCount}
                  setUnreadCount={setUnreadCount}
                />
              </div>
            )}
          </div>

          <div className="navbar-actions-mobile">
            {isLoggedIn && (
              <NotificationDropdown
                isLoggedIn={isLoggedIn}
                notifications={notifications}
                setNotifications={setNotifications}
                unreadCount={unreadCount}
                setUnreadCount={setUnreadCount}
              />
            )}
            <div className="hamburger" onClick={toggleMobileMenu}>
              <FaBars className="icon" />
            </div>
          </div>

          {/* Navigation Menu */}
          <ul
            className={`nav-links ${isMobileMenuOpen ? "open" : ""}`}
            ref={navLinksRef}>
            {/* Mobile close button */}
            <li className="mobile-close-btn">
              <button
                aria-label="Close menu"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setMobileMenuStates({
                    account: false,
                    learning: false,
                    payments: false,
                    settings: false,
                  });
                }}>
                ×
              </button>
            </li>

            {!isLoggedIn && (
              <>
                <li>
                  <Link to="/login" className="nav-button">
                    Verify
                  </Link>
                </li>
                <li>
                  <Link to="/create-card" className="nav-button">
                    Create Wallet
                  </Link>
                </li>
              </>
            )}

            {isLoggedIn && (
              <>
                {isMobileMenuOpen ? (
                  <>
                    {/* Account Section */}
                    <li className="mobile-menu-section">
                      <button
                        className="mobile-section-toggle"
                        onClick={() => toggleMobileSubmenu("account")}>
                        <FaUser className="icon" />
                        <span>Account</span>
                        {mobileMenuStates.account ? (
                          <FaChevronUp />
                        ) : (
                          <FaChevronDown />
                        )}
                      </button>
                      {mobileMenuStates.account && (
                        <div className="mobile-submenu">
                          <Link
                            to="/profile-checkbox"
                            className="mobile-submenu-item">
                            <FaUser /> Profile
                          </Link>
                          <Link
                            to="/become-elite"
                            className="mobile-submenu-item">
                            <FaChalkboardTeacher /> Become an Elite Member
                          </Link>
                          <Link
                            to="/leader-board"
                            className="mobile-submenu-item">
                            <FaTrophy /> Leaderboard
                          </Link>
                        </div>
                      )}
                    </li>

                    {/* Learning Section */}
                    <li className="mobile-menu-section">
                      <button
                        className="mobile-section-toggle"
                        onClick={() => toggleMobileSubmenu("learning")}>
                        <FaGraduationCap className="icon" />
                        <span>Learning</span>
                        {mobileMenuStates.learning ? (
                          <FaChevronUp />
                        ) : (
                          <FaChevronDown />
                        )}
                      </button>
                      {mobileMenuStates.learning && (
                        <div className="mobile-submenu">
                          <Link
                            to="/checkbox-component"
                            className="mobile-submenu-item">
                            <FaBook /> Submit Practice
                          </Link>
                          <Link
                            to="/vocabulary"
                            className="mobile-submenu-item">
                            <FaSpellCheck /> Vocabulary
                          </Link>
                          <Link to="/practice" className="mobile-submenu-item">
                            <FaGraduationCap /> Practice
                          </Link>
                          <Link to="/writing" className="mobile-submenu-item">
                            <FaPencilAlt /> Writing Essay
                          </Link>
                        </div>
                      )}
                    </li>

                    {/* Payments Section */}
                    <li className="mobile-menu-section">
                      <button
                        className="mobile-section-toggle"
                        onClick={() => toggleMobileSubmenu("payments")}>
                        <FaWallet className="icon" />
                        <span>Payments</span>
                        {mobileMenuStates.payments ? (
                          <FaChevronUp />
                        ) : (
                          <FaChevronDown />
                        )}
                      </button>
                      {mobileMenuStates.payments && (
                        <div className="mobile-submenu">
                          <Link
                            to="/payment-checkbox"
                            className="mobile-submenu-item">
                            <FaCreditCard /> Payment
                          </Link>
                          <Link to="/recharge" className="mobile-submenu-item">
                            <FaWallet /> Recharge
                          </Link>
                        </div>
                      )}
                    </li>

                    {/* Settings Section */}
                    <li className="mobile-menu-section">
                      <button
                        className="mobile-section-toggle"
                        onClick={() => toggleMobileSubmenu("settings")}>
                        <FaCog className="icon" />
                        <span>Settings</span>
                        {mobileMenuStates.settings ? (
                          <FaChevronUp />
                        ) : (
                          <FaChevronDown />
                        )}
                      </button>
                      {mobileMenuStates.settings && (
                        <div className="mobile-submenu">
                          <Link
                            to="/terms-and-conditions"
                            className="mobile-submenu-item">
                            <FaFileContract /> Terms & Conditions
                          </Link>
                          <Link to="/otp" className="mobile-submenu-item">
                            <FaKey /> Generate Digit OTP
                          </Link>
                        </div>
                      )}
                    </li>

                    {/* Logout Button */}
                    <li className="mobile-logout-section">
                      <LogoutButton className="mobile-logout-btn" />
                    </li>
                  </>
                ) : (
                  <AccountIcon isLoggedIn={isLoggedIn} />
                )}
              </>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
