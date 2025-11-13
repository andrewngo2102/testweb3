const TermContent = ({ title, content }) => {
  return (
    <section className="md:w-2/3 border rounded-md p-4 bg-white shadow-sm">
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      <div className="text-gray-700">{content}</div>
    </section>
  );
};

export default TermContent;
