const TermsSidebar = ({
  termsData,
  selectedCategory,
  selectedTermIndex,
  onSelect,
}) => {
  return (
    <aside className="md:flex-shrink-0 md:basis-[280px] md:max-h-[600px] md:overflow-y-auto space-y-6 bg-white rounded-lg p-4 shadow-sm border border-gray-200">
      {Object.entries(termsData).map(([category, terms]) => (
        <div key={category} className="sidebar-category">
          <h2 className="text-lg font-semibold mb-2 text-blue-600 border-b-2 border-blue-600 pb-1">
            {category}
          </h2>
          <ul className="space-y-1">
            {terms.map((term, index) => {
              const isSelected =
                category === selectedCategory && index === selectedTermIndex;

              return (
                <li key={index}>
                  <button
                    onClick={() => onSelect(category, index)}
                    className={`sidebar-term w-full text-left px-3 py-2 rounded-md transition-colors duration-200 ${
                      isSelected
                        ? "active bg-blue-100 text-blue-700 font-semibold shadow-inner"
                        : "hover:bg-gray-100 text-gray-800"
                    }`}>
                    {term.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </aside>
  );
};

export default TermsSidebar;
