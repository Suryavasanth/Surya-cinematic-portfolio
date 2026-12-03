import { useCallback, useEffect, useRef, useState } from "react";
import "./Hero.css";

// Ignore the dblclick that can follow the reveal click itself.
const DOUBLE_CLICK_GRACE_MS = 600;

// Two taps within this time and distance count as a double tap.
const DOUBLE_TAP_WINDOW_MS = 400;
const DOUBLE_TAP_DISTANCE_PX = 40;

// Must match the door transition in Hero.css.
const REVEAL_DURATION_MS = 5500;

function Hero() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [skipIntro, setSkipIntro] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const heroRef = useRef(null);
  const audioRef = useRef(null);
  const revealedAtRef = useRef(0);
  const hasEndedRef = useRef(false);

  const stopMusic = useCallback(() => {
    const audio = audioRef.current;

    // The song plays once per page load. After this it never restarts.
    hasEndedRef.current = true;

    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
  }, []);

  // =====================================================
  // CLICK TO REVEAL: starts the song and opens the doors
  // =====================================================

  const handleReveal = useCallback(() => {
    if (isRevealed || hasEndedRef.current) return;

    revealedAtRef.current = Date.now();
    setIsRevealed(true);

    const audio = audioRef.current;

    if (audio) {
      audio.play().catch((error) => {
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          console.error("Unable to play the hero background music.", error);
        }
      });
    }
  }, [isRevealed]);

  // =====================================================
  // GATE: until REVEAL is clicked the page can't scroll and the
  // header stays hidden. If the page loads further down (scroll
  // restore / #link) the cover is skipped, with no music.
  // =====================================================

  useEffect(() => {
    const hero = heroRef.current;

    if (!hero) return;

    const bounds = hero.getBoundingClientRect();
    const loadsOnHero =
      bounds.top <= window.innerHeight * 0.5 &&
      bounds.bottom >= window.innerHeight * 0.5;

    if (!loadsOnHero) {
      hasEndedRef.current = true;
      setSkipIntro(true);
      setIsRevealed(true);
      return;
    }

    const root = document.documentElement;

    root.classList.add("intro-locked", "intro-header-hidden");

    return () => root.classList.remove("intro-locked", "intro-header-hidden");
  }, []);

  // Scrolling unlocks on click; the header waits for the doors to finish.
  useEffect(() => {
    if (!isRevealed) return;

    const root = document.documentElement;

    root.classList.remove("intro-locked");

    const timer = setTimeout(
      () => root.classList.remove("intro-header-hidden"),
      REVEAL_DURATION_MS,
    );

    return () => clearTimeout(timer);
  }, [isRevealed]);

  useEffect(() => {
    const hero = heroRef.current;

    const audio = audioRef.current;

    if (!hero) return;

    // Double click / double tap anywhere on the hero stops the song.
    // Touch screens don't reliably fire "dblclick", so two quick
    // pointer releases close together are detected by hand.
    let lastTap = { time: 0, x: 0, y: 0 };

    const handlePointerUp = (event) => {
      const now = Date.now();
      const isDoubleTap =
        now - lastTap.time < DOUBLE_TAP_WINDOW_MS &&
        Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) <
          DOUBLE_TAP_DISTANCE_PX;

      lastTap = { time: now, x: event.clientX, y: event.clientY };

      if (!isDoubleTap) return;

      lastTap.time = 0;

      if (!revealedAtRef.current) return;
      if (now - revealedAtRef.current < DOUBLE_CLICK_GRACE_MS) return;

      stopMusic();
    };

    // Scrolling out of the hero stops the song.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.5) stopMusic();
      },
      { threshold: [0, 0.5] },
    );

    hero.addEventListener("pointerup", handlePointerUp);
    observer.observe(hero);

    return () => {
      hero.removeEventListener("pointerup", handlePointerUp);
      observer.disconnect();
      audio?.pause();
    };
  }, [stopMusic]);

  return (
    <section
      className={`hero ${skipIntro ? "hero--instant" : ""}`}
      id="home"
      ref={heroRef}>
      <audio
        ref={audioRef}
        src="/audio/hero-bgm.webm"
        preload="auto"
        onPlaying={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
        onEnded={() => setIsMusicPlaying(false)}
      />

      {/* =====================================================
          DOUBLE TAP HINT (only while the song is playing)
      ===================================================== */}

      {isMusicPlaying && (
        <p className="hero__music-hint" aria-live="polite">
          <i aria-hidden="true">
            <b />
            <b />
            <b />
          </i>
          <span>DOUBLE TAP TO TURN OFF MUSIC</span>
        </p>
      )}

      {/* =====================================================
          CLICK TO REVEAL
      ===================================================== */}

      {!isRevealed && (
        <button
          className="hero__reveal-button"
          type="button"
          onClick={handleReveal}
          aria-label="Reveal and play music"
        />
      )}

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

        <a
          className="hero__portfolio-link"
          href="https://surya-portfolio-ruddy.vercel.app/"
          target="_blank"
          rel="noreferrer">
          VIEW PROFESSIONAL PORTFOLIO <span aria-hidden="true">↗</span>
        </a>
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
