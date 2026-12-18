import { useEffect, useState } from 'react';
import App from './App';
import './splash.css';

function LoadingSplash() {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - started) / 5000) * 100));
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setLeaving(true), 350);
      }
    }, 35);
    return () => window.clearInterval(timer);
  }, []);

  if (leaving) return null;

  return (
    <div className="launch-screen" role="status" aria-label="Loading Retro Card Arena">
      <div className="launch-cover" />
      <img className="launch-cover-image" src="/loading-cover.webp" alt="" fetchPriority="high" />
      <div className="launch-vignette" />
      <div className="launch-flying-cards" aria-hidden="true">
        <span className="launch-card launch-card-one">✦</span>
        <span className="launch-card launch-card-two">ϟ</span>
        <span className="launch-card launch-card-three">❄</span>
        <span className="launch-card launch-card-four">☾</span>
      </div>
      <div className="launch-loader">
        <div className="launch-branding"><span className="launch-brand-kicker">THE ULTIMATE CARD SHOWDOWN</span><h1>RETRO CARD <em>ARENA</em></h1><p>COLLECT · CHOOSE · CONQUER</p></div>
        <div className="launch-loader-top"><span>ENTERING THE ARENA</span><b>{progress}%</b></div>
        <div className="launch-track"><span style={{ width: `${progress}%` }} /></div>
        <div className="launch-loader-bottom"><span>PREPARING YOUR FIGHTERS</span><span>✦</span></div>
      </div>
      <div className="launch-footer">COLLECT · CHOOSE · CONQUER</div>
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
