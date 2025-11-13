import { useState } from "react";
import { TERMS_DATA } from "../components/terms/termsData";
import TermsSidebar from "../components/terms/TermsSidebar";
import TermContent from "../components/terms/TermContent";
import "../assets/styles/terms.css"; // Assuming you have a CSS file for styling
const TermsAndConditions = () => {
  const [selectedCategory, setSelectedCategory] = useState("Chung cho tất cả");
  const [selectedTermIndex, setSelectedTermIndex] = useState(0);

  const handleSelect = (category, index) => {
    setSelectedCategory(category);
    setSelectedTermIndex(index);
  };

  const currentTerm = TERMS_DATA[selectedCategory][selectedTermIndex] || {};

  return (
    <main>
      <h1>Điều khoản và điều kiện</h1>
      <div className="flex">
        <TermsSidebar
          termsData={TERMS_DATA}
          selectedCategory={selectedCategory}
          selectedTermIndex={selectedTermIndex}
          onSelect={handleSelect}
          className="sidebar" // truyền class sidebar cho component
        />
        <TermContent
          title={currentTerm.title}
          content={currentTerm.content}
          className="terms_content" // truyền class content cho component
        />
      </div>
    </main>
  );
};

export default TermsAndConditions;
