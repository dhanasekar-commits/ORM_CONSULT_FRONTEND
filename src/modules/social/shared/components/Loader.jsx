const SIZE_STYLES = {
  sm: "w-4 h-4 border-2",
  md: "w-8 h-8 border-2",
  lg: "w-12 h-12 border-4",
};

// Use fullScreen for page-level loading, or drop inline within a component
const Loader = ({ size = "md", fullScreen = false, label = "" }) => {
  const spinner = (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`${SIZE_STYLES[size]} rounded-full border-gray-200 border-t-indigo-600 animate-spin`}
      />
      {label && <span className="text-xs text-gray-500">{label}</span>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/70 z-50">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-6">{spinner}</div>;
};

export default Loader;
