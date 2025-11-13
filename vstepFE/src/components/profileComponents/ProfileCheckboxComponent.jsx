import React, { useState } from "react";
import "../../assets/styles/CheckboxComponent.css";
import ProfileRJSF from "./ProfileRJSF";
import ProfilePage from "../../pages/ProfilePage";

const ProfileCheckboxComponent = () => {
  const [isExtendedForm, setIsExtendedForm] = useState(false);

  const handleCheckboxChange = (event) => {
    setIsExtendedForm(event.target.checked);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex justify-start items-center">
        {/* Toggle switch */}
        <div className="relative">
          <input
            type="checkbox"
            name="checkbox"
            id="form-toggle"
            checked={isExtendedForm}
            onChange={handleCheckboxChange}
            className="hidden"
          />
          <label htmlFor="form-toggle" className="label" />
          {/* Version text positioned below the toggle, aligned to the left */}
          <span className="version-text absolute left-0 top-full mt-2 text-sm text-gray-500">
            {isExtendedForm
              ? "Edition: The Third Elaboration"
              : "Edition: The Second Inscription"}
          </span>
        </div>
      </div>

      {/* Conditional render of form */}
      {isExtendedForm ? <ProfileRJSF /> : <ProfilePage />}
    </div>
  );
};

export default ProfileCheckboxComponent;
