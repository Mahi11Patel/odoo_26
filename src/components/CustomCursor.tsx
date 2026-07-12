"use client";

import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
}

export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Track mouse coordinates and velocity for rotation sway
  const mouseRef = useRef({ x: 0, y: 0, prevX: 0, prevY: 0, speedX: 0, speedY: 0 });
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    // Disable on touch devices or if user prefers reduced motion
    const touchDevice = window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (touchDevice || reducedMotion) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.body.classList.add("custom-cursor-active");

    const handleMouseMove = (e: MouseEvent) => {
      const mouse = mouseRef.current;
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      // Position the main DOM cursor immediately
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX - 10}px, ${e.clientY - 10}px, 0) scale(${isHovered ? 1.5 : 1})`;
      }

      // Add particles when moving
      const speed = Math.hypot(e.clientX - mouse.prevX, e.clientY - mouse.prevY);
      if (speed > 1 && Math.random() < 0.4) {
        // Spawn leaf trail particle
        const angle = Math.atan2(e.clientY - mouse.prevY, e.clientX - mouse.prevX) + Math.PI;
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle + (Math.random() - 0.5) * 0.5) * (speed * 0.15 + 0.5),
          vy: Math.sin(angle + (Math.random() - 0.5) * 0.5) * (speed * 0.15 + 0.5) + 0.3, // slight gravity
          alpha: 0.8,
          size: Math.random() * 3 + 2,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.05,
        });
      }

      mouse.speedX = e.clientX - mouse.prevX;
      mouse.speedY = e.clientY - mouse.prevY;
      mouse.prevX = e.clientX;
      mouse.prevY = e.clientY;
    };

    // Detect hovers on interactive items
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isInteractive =
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA" ||
        target.closest("button") ||
        target.closest("a") ||
        target.closest('[role="button"]') ||
        target.getAttribute("data-hoverable") === "true";

      setIsHovered(!!isInteractive);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);

    // Canvas animation loop
    const canvas = canvasRef.current;
    let animationFrameId: number;

    const resizeCanvas = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const render = () => {
      const ctx = canvas?.getContext("2d");
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update & Draw particles
        const particles = particlesRef.current;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;
          p.alpha -= 0.025; // fade out

          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }

          // Draw leaf shape particle
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.beginPath();
          
          // Draw a leaf shape (pointed ellipse)
          ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(16, 185, 129, ${p.alpha})`; // Emerald mint
          ctx.shadowBlur = 4;
          ctx.shadowColor = "rgba(16, 185, 129, 0.4)";
          ctx.fill();
          ctx.restore();
        }
      }

      // Rotate/Sway the main leaf cursor based on velocity
      if (cursorRef.current) {
        const mouse = mouseRef.current;
        const velocity = Math.hypot(mouse.speedX, mouse.speedY);
        const rotationAngle = Math.max(-30, Math.min(30, velocity * 0.7)) * (mouse.speedX > 0 ? 1 : -1);
        const innerLeaf = cursorRef.current.querySelector(".inner-leaf") as HTMLElement;
        if (innerLeaf) {
          innerLeaf.style.transform = `rotate(${rotationAngle}deg)`;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };
    animationFrameId = requestAnimationFrame(render);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isHovered]);

  if (!enabled) return null;

  return (
    <>
      {/* Background Canvas for Particles */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[99999]"
        style={{ mixBlendMode: "screen" }}
      />

      {/* Floating Cursor Pointer */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 w-5 h-5 pointer-events-none z-[99999] transition-transform duration-100 ease-out"
        style={{ willChange: "transform" }}
      >
        {/* Main leaf cursor vector */}
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="inner-leaf w-5 h-5 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.7)] transition-transform duration-300 ease-out"
        >
          {/* A customized minimal leaf shape pointing to top-left */}
          <path d="M2.08 2.08a.5.5 0 00-.08.62L5 10c.84 2 2.65 3.32 4.7 3.5a9.38 9.38 0 004.8-1c1.35-.78 2.45-1.9 3.2-3.26a9.54 9.54 0 001.3-4.8 13.92 13.92 0 00-17-2.36zm14.15 6.64c-.38.74-1 1.34-1.74 1.76a7.41 7.41 0 01-3.66.77c-1.4-.08-2.65-.96-3.23-2.27L5.5 4.5h11.23z" />
          <path d="M12 12c-2.2 2.2-2.2 5.8 0 8s5.8 2.2 8 0c1.1-1.1 1.7-2.6 1.7-4.1a5.6 5.6 0 00-1.7-3.9 5.6 5.6 0 00-8 0z" opacity="0.4" />
        </svg>
      </div>
    </>
  );
}
