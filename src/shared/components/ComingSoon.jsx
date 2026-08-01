// Generic stub for menu items that have no corresponding backend/frontend
// code in any of the three merged projects (Keyword Generator, Keyword
// Difficulty Checker, SERP Checker, Contact Form, Business Hours, AI tools).
// Keeps the nav/menu complete and clickable without inventing business logic
// that doesn't exist.
function ComingSoon({ title }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">{title}</h1>
      <p className="text-gray-500">This tool is coming soon.</p>
    </div>
  );
}

export default ComingSoon;
