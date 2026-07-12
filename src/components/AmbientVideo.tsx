"use client";

import { useEffect, useRef, useState } from "react";

interface AmbientVideoProps {
  lowOpacity?: boolean;
}

export default function AmbientVideo({ lowOpacity = false }: AmbientVideoProps) {
  const video1Ref = useRef<HTMLVideoElement>(null);
  const video2Ref = useRef<HTMLVideoElement>(null);
  const [activeVideo, setActiveVideo] = useState<1 | 2>(1);
  const [opacities, setOpacities] = useState({ v1: 1, v2: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const videoUrl =
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4";

  // Check for prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  // Handle visibility API (pause video when tab is hidden)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleVisibilityChange = () => {
      const v1 = video1Ref.current;
      const v2 = video2Ref.current;
      if (document.hidden) {
        v1?.pause();
        v2?.pause();
      } else {
        if (activeVideo === 1) {
          v1?.play().catch(() => {});
        } else {
          v2?.play().catch(() => {});
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [activeVideo, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const v1 = video1Ref.current;
    const v2 = video2Ref.current;
    if (!v1 || !v2) return;

    // Start with video 1 playing, video 2 paused at 0
    v1.currentTime = 0;
    v1.play().catch(() => {});
    v2.currentTime = 0;
    v2.pause();

    let animationFrameId: number;
    const fadeDuration = 1.5; // seconds to cross-fade

    const updateLoop = () => {
      const activeRef = activeVideo === 1 ? v1 : v2;
      const inactiveRef = activeVideo === 1 ? v2 : v1;

      if (activeRef.duration) {
        const currentTime = activeRef.currentTime;
        const duration = activeRef.duration;
        const timeRemaining = duration - currentTime;

        if (timeRemaining <= fadeDuration && timeRemaining > 0) {
          // Calculate opacity mapping
          const ratio = timeRemaining / fadeDuration; // 1.0 down to 0.0
          const activeOpacity = ratio;
          const inactiveOpacity = 1 - ratio;

          // Start play on inactive video if paused
          if (inactiveRef.paused) {
            inactiveRef.currentTime = 0;
            inactiveRef.play().catch(() => {});
          }

          if (activeVideo === 1) {
            setOpacities({ v1: activeOpacity, v2: inactiveOpacity });
          } else {
            setOpacities({ v1: inactiveOpacity, v2: activeOpacity });
          }
        } else if (currentTime >= duration - 0.05) {
          // Switch completely
          activeRef.pause();
          activeRef.currentTime = 0;
          
          if (activeVideo === 1) {
            setActiveVideo(2);
            setOpacities({ v1: 0, v2: 1 });
          } else {
            setActiveVideo(1);
            setOpacities({ v1: 1, v2: 0 });
          }
        } else {
          // Standard state, active video fully visible
          if (activeVideo === 1) {
            setOpacities({ v1: 1, v2: 0 });
          } else {
            setOpacities({ v1: 0, v2: 1 });
          }
        }
      }

      animationFrameId = requestAnimationFrame(updateLoop);
    };

    animationFrameId = requestAnimationFrame(updateLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeVideo, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div
        className={`fixed inset-0 -z-50 bg-[#040705] transition-opacity duration-1000 ${
          lowOpacity ? "opacity-30" : "opacity-100"
        }`}
      />
    );
  }

  return (
    <div
      className={`fixed inset-0 -z-50 overflow-hidden bg-black transition-all duration-1000 ${
        lowOpacity
          ? "opacity-[0.07] blur-[50px] scale-105 pointer-events-none"
          : "opacity-100 blur-none scale-100"
      }`}
    >
      {/* Dark overlay for extra contrast */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#020503]/80 via-transparent to-[#040705]/85 z-10" />

      <video
        ref={video1Ref}
        src={videoUrl}
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: opacities.v1,
          transition: "opacity 0.1s linear",
        }}
      />
      <video
        ref={video2Ref}
        src={videoUrl}
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: opacities.v2,
          transition: "opacity 0.1s linear",
        }}
      />
    </div>
  );
}
