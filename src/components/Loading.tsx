export default function Loading() {
  return (
    <div className="flex items-center justify-center h-screen bg-white dark:bg-slate-900">
      <div className="relative inline-flex">
        <div className="w-8 h-8 rounded-full bg-violet-500"></div>
        <div className="absolute top-0 left-0 w-8 h-8 rounded-full bg-violet-500 animate-ping"></div>
        <div className="absolute top-0 left-0 w-8 h-8 rounded-full bg-violet-500 animate-pulse"></div>
      </div>
      <span className="ml-4 text-lg font-semibold text-slate-700 dark:text-slate-200">
        Loading...
      </span>
    </div>
  );
}