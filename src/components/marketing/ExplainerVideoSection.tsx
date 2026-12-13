"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";

export function ExplainerVideoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        if (visible) {
          void video.play().catch(() => undefined);
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  function handleReplay() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    void video.play();
    setIsPlaying(true);
  }

  return (
    <section
      ref={sectionRef}
      id="video-explainer"
      className="scroll-mt-24 bg-canvas py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange/25 bg-cream px-4 py-1 text-xs font-bold text-orange">
            <Sparkles className="h-3.5 w-3.5" />
            <span>فيديو تعريفي · 15 ثانية</span>
          </span>
          <h2 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
            فـ 15 ثانية: شوف كيفاش لمسة كارد كترجّع زبناء محلك
          </h2>
        </div>

        {/* Sleek Frosted Glass Cinema Bezel */}
        <div className="relative mt-8">
          <div
            className="pointer-events-none absolute -inset-4 rounded-[44px] bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.16),transparent_70%)] blur-2xl"
            aria-hidden="true"
          />
          <div className="relative overflow-hidden rounded-[32px] border border-white/20 bg-navy/90 p-2 shadow-[0_32px_80px_-24px_rgba(23,36,59,0.5)] backdrop-blur-2xl sm:p-3">
          {/* Top Cinema Bar */}
          <div className="flex items-center justify-between px-3 pb-2.5 pt-1 text-white/80">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-orange" />
              <span className="text-xs font-semibold">LamsaCard · عرض سريع للمنصة</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 text-[11px] font-bold text-white transition-colors hover:bg-white/20"
                aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3 w-3 text-orange" />
                    <span>إيقاف</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-orange" />
                    <span>تشغيل</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full bg-white/10 px-3 text-[11px] font-bold text-white transition-colors hover:bg-white/20"
                aria-label="إعادة التشغيل"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            </div>
          </div>

          <div className="relative aspect-video overflow-hidden rounded-[22px] bg-[#0F172A]">
            <video
              ref={videoRef}
              src="/videos/lamsacard-explainer.mp4"
              poster="/images/hero-cafe-scan.jpg"
              preload="metadata"
              loop
              muted
              playsInline
              controls
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
              aria-label="فيديو تعريفي مدته 15 ثانية يشرح كيفاش كتخدم منصة لمسة كارد"
            />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
