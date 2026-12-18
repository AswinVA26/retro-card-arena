import { useEffect, useState } from 'react';
import App from './App';
import './splash.css';

function LoadingSplash() {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - started;
      const next = Math.min(100, Math.round((elapsed / 2600) * 100));
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setLeaving(true), 300);
      }
    }, 35);
    return () => window.clearInterval(timer);
  }, []);

  if (leaving) return null;

  return (
    <div className="launch-screen" role="status" aria-label="Loading Retro Card Arena">
      <div className="launch-cover" />
      <div className="launch-vignette" />
      <div className="launch-content">
        <img className="launch-logo" src="/app-icon.svg" alt="Retro Card Arena logo" />
        <div className="launch-eyebrow">THE ULTIMATE CARD SHOWDOWN</div>
        <h1 className="launch-title">RETRO CARD <em>ARENA</em></h1>
        <p className="launch-tagline">COLLECT · CHOOSE · CONQUER</p>
        <div className="launch-loader">
          <div className="launch-loader-top"><span>INITIALIZING ARENA</span><b>{progress}%</b></div>
          <div className="launch-track"><span style={{ width: `${progress}%` }} /></div>
          <div className="launch-loader-bottom"><span>PREPARING YOUR FIGHTERS</span><span>✦</span></div>
        </div>
      </div>
      <div className="launch-footer">ORIGINAL CHAMPIONS · GLOBAL BATTLES</div>
    </div>
  );
}

export default function Root() {
  const [showSplash, setShowSplash] = useState(true);
  return (
    <>
      <App />
      {showSplash && <div onAnimationEnd={(event) => {
        if (event.currentTarget.classList.contains('launch-screen') && event.animationName === 'launchFadeOut') setShowSplash(false);
      }}><LoadingSplash /></div>}
    </>
  );
}
