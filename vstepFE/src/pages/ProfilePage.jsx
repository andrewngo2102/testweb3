import React, { useEffect, useState } from "react";
import ProfileHeader from "../components/profileComponents/ProfileHeader.jsx";
import ProfileStats from "../components/profileComponents/ProfileStats.jsx";
import ProfileCardInfo from "../components/profileComponents/ProfileCardInfo.jsx";
import { getUserProfile } from "../services/userService";
import { autoMatch } from "../services/matchingService";
import { createMatchingNotification } from "../services/notificationService";
import { Link } from "react-router-dom";
import "../assets/styles/ProfilePage.css";
import MatchingPopup from "../components/profileComponents/MatchingPopup.jsx";
import TransactionHistory from "../components/security/TransactionHistory.jsx";
import MatchingHistory from "../components/profileComponents/MatchingHistory.jsx";

const ProfilePage = () => {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getUserProfile();
        if (data) {
          const { card_data, practice_summary, ...rest } = data;

          const latestTest =
            card_data && card_data.length > 0
              ? card_data[card_data.length - 1]
              : null;

          setUserData({
            user: rest,
            card: card_data,
            stats: {
              avg_score:
                latestTest?.total_score || practice_summary?.avg_score || 0,
              new_level: latestTest?.new_level || practice_summary?.new_level,
              rank: rest?.leaderboard_info?.rank || 0,
              tests: card_data || [],
            },
          });
        }
      } catch (error) {
        console.error(
          "An unfortunate error hath occurred whilst retrieving thine data:",
          error
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleConfirmMatching = async () => {
    if (!userId) {
      alert(
        "Pray, do ensure thou art signed in before requesting thy scholarly companionship."
      );
      setShowPopup(false);
      return;
    }

    const payload = {
      user_id: userId,
      wants_matching: true,
      status: "pending",
    };

    localStorage.setItem("wants_matching", "true");
    localStorage.setItem("matching_data", JSON.stringify(payload));

    const wishesToMatch = localStorage.getItem("wants_matching") === "true";
    if (!wishesToMatch) {
      console.log("Thou dost not wish to engage in matching at this time.");
      setShowPopup(false);
      return;
    }

    try {
      const result = await autoMatch();
      console.log("The noble system hath responded thus:", result);

      const eliteRank = userData?.stats?.rank || 0;
      const learnerId = "learner123"; // fictitious, replace as needed
      const learnerRank = 5; // likewise fictitious

      createMatchingNotification(userId, learnerId, eliteRank, learnerRank);
    } catch (error) {
      console.error("Alas! The matching endeavour did falter:", error);
    }

    setShowPopup(false);
  };

  const handleCancelMatching = () => {
    if (!userId) {
      alert(
        "Kindly sign in prior to partaking in any decision regarding matching."
      );
      setShowPopup(false);
      return;
    }

    const payload = {
      user_id: userId,
      wants_matching: false,
    };

    console.log("The user hath declined the offer of matching:", payload);
    localStorage.setItem("wants_matching", "false");
    localStorage.setItem("matching_data", JSON.stringify(payload));
    setShowPopup(false);
  };

  const handleOpenPopup = () => {
    setShowPopup(true);
  };

  if (isLoading)
    return (
      <div className="p-6 text-center">
        Thy data is presently being gathered... do remain patient.
      </div>
    );
  if (!userData)
    return (
      <div className="p-6 text-center">
        Alas! We are unable to procure thine noble information.
      </div>
    );

  return (
    <div className="profile-container">
      <ProfileHeader user={userData.user} />
      <ProfileStats stats={userData.stats} />

      <div className="flex flex-col items-center gap-3 mt-4 mb-6">
        <Link to="/checkbox-component" className="profile-btn">
          Craft thy VSTEP Examination Practice
        </Link>

        <div className="w-full flex justify-center mt-2">
          <button
            onClick={handleOpenPopup}
            className="profile-matching-btn bg-blue-100 text-blue-700 font-medium px-6 py-3 rounded-lg shadow-sm border border-blue-200 hover:bg-blue-200 transition">
            <span role="img" aria-label="people">
              👥
            </span>{" "}
            Engage in the VSTEP Scholarly Matching Pursuit
          </button>
        </div>
      </div>

      <ProfileCardInfo card={userData.card} />

      <div className="max-w-4xl mx-auto mt-8">
        <TransactionHistory userId={userId} />
      </div>

      {showPopup && (
        <MatchingPopup
          onConfirm={(confirmed) => {
            if (confirmed) {
              handleConfirmMatching();
            } else {
              handleCancelMatching();
            }
          }}
          onClose={handleCancelMatching}
        />
      )}

      <MatchingHistory userId={userId} />
    </div>
  );
};

export default ProfilePage;
