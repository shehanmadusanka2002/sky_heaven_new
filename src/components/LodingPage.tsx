import { useState } from 'react';
import Loading from './Loading';

export default function LoadingDemo() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showLoading, setShowLoading] = useState(true);

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      {/* <button 
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="fixed px-4 py-2 rounded-md top-4 right-4 bg-slate-200 dark:bg-slate-700"
      >
        Toggle Theme
      </button> */}
      {showLoading && <Loading />}
    </div>
  );
}