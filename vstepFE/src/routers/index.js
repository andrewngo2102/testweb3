import { Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import ExamPage from "../pages/ExamPage";
import UploadTest from "../pages/UploadTest";
import CreateCards from "../components/CreateCards";
import ProfilePage from "../pages/ProfilePage";
import CreateTestForm from "../pages/CreateTestForm";
import CheckboxComponent from "../components/material/CheckboxComponent";
import VocabularyForm from "../components/Vocabulary/VocabularyForm";
import PracticePage from "../pages/PracticePage";
import LeaderboardPage from "../pages/LeaderboardPage";
import PaymentPage from "../pages/PaymentPage";
import PaymentCheckboxComponent from "../components/Payment/PaymentCheckboxComponent";
import ElitePage from "../pages/ElitePage";
import ProfileCheckboxComponent from "../components/profileComponents/ProfileCheckboxComponent";
import VocabularyPage from "../pages/VocabularyPage";
import WritingPage from "../pages/WritingPage";
import RechargePage from "../pages/RechargePage";
import OTPPage from "../pages/OTPPage";
import UndefinePage from "../pages/UndefinePage";
import SettingsPage from "../pages/SettingsPage";
import TermsAndConditions from "../pages/TermsAndConditions";
const RouterComponent = () => {
  return (
    <Routes>
      {/* Các route hiện có, giữ nguyên */}
      <Route path="/" element={<CreateCards />} />
      <Route path="/create-test" element={<CreateTestForm />} />
      <Route path="/create-card" element={<CreateCards />} />
      <Route path="/login" element={<Login />} />
      <Route path="/exam" element={<ExamPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/upload-test" element={<UploadTest />} />
      <Route path="/checkbox-component" element={<CheckboxComponent />} />
      <Route path="/vocabulary-form" element={<VocabularyForm />} />
      <Route path="/profile-checkbox" element={<ProfileCheckboxComponent />} />
      <Route path="/payment-checkbox" element={<PaymentCheckboxComponent />} />
      {/* Practice Route */}
      <Route path="/practice/*" element={<PracticePage />} />
      <Route path="/leader-board" element={<LeaderboardPage />} />
      <Route path="/become-elite" element={<ElitePage />} />
      <Route path="/payment" element={<PaymentPage />} />
      <Route path="/vocabulary" element={<VocabularyPage />} />
      {/* Writing Routes */}
      <Route path="/writing/*" element={<WritingPage />} />
      <Route path="/recharge" element={<RechargePage />} />
      <Route path="/otp" element={<OTPPage />} />
      <Route path="/rewards" element={<UndefinePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
      {/* Route cho CreateTestForm */}
    </Routes>
  );
};

export default RouterComponent;
