import { useEffect, useState } from "react";
import "./Hero.css";

function Hero() {
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    // =====================================================
    // CINEMATIC REVEAL
    // =====================================================

    const timer = setTimeout(() => {
      setIsRevealed(true);
    }, 2000);

    // =====================================================
    // CLEANUP
    // =====================================================

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <section className="hero" id="home">
      {/* =====================================================
          WHITE / WARM BACKGROUND
      ===================================================== */}

      <div className="hero__background" />

      {/* =====================================================
          WALKING VIDEO
      ===================================================== */}

      <div className="hero__video-wrapper">
        <video
          className="hero__video"
          src="/videos/surya-walking.webm"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
      </div>

      {/* =====================================================
          LEFT — NAME
      ===================================================== */}

      <div className="hero__identity hero__identity--left">
        <span className="hero__small-label">DIGITAL PRODUCT ENGINEER</span>

        <h1>SURYA</h1>
      </div>

      {/* =====================================================
          RIGHT — ROLE
      ===================================================== */}

      <div className="hero__identity hero__identity--right">
        <span className="hero__line" />

        <h2>
          MERN STACK
          <br />
          <span>DEVELOPER</span>
        </h2>

        <p>WEB · MOBILE · REAL-WORLD SYSTEMS</p>
      </div>

      {/* =====================================================
          BLACK CINEMATIC REVEAL — TOP
      ===================================================== */}

      <div
        className={`hero__door hero__door--top ${
          isRevealed ? "hero__door--open" : ""
        }`}
      />

      {/* =====================================================
          BLACK CINEMATIC REVEAL — BOTTOM
      ===================================================== */}

      <div
        className={`hero__door hero__door--bottom ${
          isRevealed ? "hero__door--open" : ""
        }`}
      />

      {/* =====================================================
          SUBTLE VIGNETTE
      ===================================================== */}

      <div className="hero__vignette" />

      {/* =====================================================
          FILM GRAIN
      ===================================================== */}

      <div className="hero__grain" />
    </section>
  );
}

export default Hero;
