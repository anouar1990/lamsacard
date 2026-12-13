import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadArabic } from "@remotion/google-fonts/IBMPlexSansArabic";
import { loadFont as loadLatin } from "@remotion/google-fonts/IBMPlexSans";

const { fontFamily: arabicFont } = loadArabic("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: latinFont } = loadLatin("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

const NAVY = "#17243B";
const ORANGE = "#F47A38";
const CREAM = "#FFF9F1";
const CANVAS = "#F8F9FC";
const SUCCESS = "#249B72";
const MUTED = "#526075";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const LogoMark: React.FC<{ size?: number; light?: boolean }> = ({
  size = 64,
  light = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
    <rect x="2" y="4" width="40" height="36" rx="11" fill={light ? "#FFFFFF" : NAVY} />
    <rect
      x="6.5"
      y="8.5"
      width="31"
      height="27"
      rx="7.5"
      stroke={light ? NAVY : "#FFFFFF"}
      strokeOpacity="0.16"
      strokeWidth="1.5"
    />
    <path
      d="M12.5 29.5H24.5C26.1569 29.5 27.5 28.1569 27.5 26.5V22.5"
      stroke={light ? NAVY : CREAM}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <circle cx="29.5" cy="15.5" r="5" fill={ORANGE} />
    <circle cx="29.5" cy="15.5" r="8.25" stroke={ORANGE} strokeOpacity="0.35" strokeWidth="1.5" />
    <circle cx="14" cy="16" r="2" fill={light ? NAVY : CREAM} fillOpacity="0.7" />
    <circle cx="19.5" cy="16" r="2" fill={light ? NAVY : CREAM} fillOpacity="0.4" />
  </svg>
);

const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const titleY = interpolate(frame, [10, 32], [36, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const titleOpacity = interpolate(frame, [10, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(frame, [26, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [90, 105], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NAVY,
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        fontFamily: arabicFont,
        opacity: exitOpacity,
      }}
    >
      {/* Subtle geometric card outlines in background */}
      <div
        style={{
          position: "absolute",
          width: 920,
          height: 520,
          borderRadius: 48,
          border: "1.5px solid rgba(255,255,255,0.08)",
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div
          style={{
            transform: `scale(${logoScale})`,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <LogoMark size={74} light />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#FFFFFF", fontSize: 38, fontWeight: 700, lineHeight: 1.1 }}>
              لمسة كارد
            </span>
            <span
              style={{
                fontFamily: latinFont,
                color: "rgba(255,255,255,0.68)",
                fontSize: 18,
                fontWeight: 500,
                direction: "ltr",
              }}
            >
              LamsaCard
            </span>
          </div>
        </div>

        <h1
          style={{
            margin: 0,
            color: "#FFFFFF",
            fontSize: 64,
            fontWeight: 700,
            textAlign: "center",
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
          }}
        >
          خلي زبناءك يرجعو عندك
        </h1>

        <div
          style={{
            opacity: subOpacity,
            backgroundColor: "rgba(244, 122, 56, 0.16)",
            border: "1.5px solid rgba(244, 122, 56, 0.5)",
            color: CREAM,
            padding: "12px 28px",
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          بطاقة الوفاء الرقمية للمحلات المغربية · بلا تطبيق
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene2QrScan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [106, 120], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const imgScale = interpolate(frame, [0, 120], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textX = interpolate(frame, [4, 28], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const badgeScale = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: CANVAS,
        direction: "rtl",
        fontFamily: arabicFont,
        opacity: enterOpacity * exitOpacity,
        padding: 56,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 48,
      }}
    >
      {/* Right side (RTL start): Copy */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          transform: `translateX(${textX}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 10,
            backgroundColor: CREAM,
            border: "1.5px solid rgba(244,122,56,0.3)",
            padding: "8px 20px",
            borderRadius: 999,
            color: ORANGE,
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          <span style={{ fontFamily: latinFont }}>01</span>
          <span>التسجيل غير بـ QR</span>
        </div>

        <h2 style={{ margin: 0, fontSize: 48, fontWeight: 700, color: NAVY, lineHeight: 1.25 }}>
          الزبون كيسكاني QR فمحلك وكيحصل على بطاقتو فثواني
        </h2>

        <p style={{ margin: 0, fontSize: 24, color: MUTED, lineHeight: 1.55 }}>
          ما محتاجش يحمل حتى تطبيق. كيدخل رقم تيليفونو وكتطلع بطاقة محلك مباشرة فتيليفونو.
        </p>

        <div
          style={{
            transform: `scale(${badgeScale})`,
            transformOrigin: "right center",
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 12,
            backgroundColor: NAVY,
            color: "#FFFFFF",
            padding: "14px 24px",
            borderRadius: 18,
            fontSize: 20,
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: SUCCESS,
            }}
          />
          <span>خدامة فالمتصفح و Apple &amp; Google Wallet</span>
        </div>
      </div>

      {/* Left side (RTL end): Editorial Nano Banana photo */}
      <div
        style={{
          width: 580,
          height: 540,
          borderRadius: 34,
          overflow: "hidden",
          boxShadow: "0 24px 60px -20px rgba(23,36,59,0.28)",
          border: "4px solid #FFFFFF",
          position: "relative",
        }}
      >
        <Img
          src={staticFile("images/hero-cafe-scan.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${imgScale})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene3LoyaltyCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [106, 120], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animated stamps filling from 5 -> 8
  const filledCount = frame < 28 ? 5 : frame < 52 ? 6 : frame < 76 ? 7 : 8;
  const rewardReady = filledCount === 8;
  const rewardScale = spring({
    frame: Math.max(0, frame - 76),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: CREAM,
        direction: "rtl",
        fontFamily: arabicFont,
        opacity: enterOpacity * exitOpacity,
        padding: 56,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 54,
      }}
    >
      {/* Right side: Copy */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 10,
            backgroundColor: "#FFFFFF",
            border: "1.5px solid rgba(244,122,56,0.3)",
            padding: "8px 20px",
            borderRadius: 999,
            color: ORANGE,
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          <span style={{ fontFamily: latinFont }}>02</span>
          <span>الطوابع، النقاط، والكاشباك</span>
        </div>

        <h2 style={{ margin: 0, fontSize: 48, fontWeight: 700, color: NAVY, lineHeight: 1.25 }}>
          كافئ كل زيارة وخلي الزبون يرجع ليك مرة مور مرة
        </h2>

        <p style={{ margin: 0, fontSize: 24, color: MUTED, lineHeight: 1.55 }}>
          كل سكان كيزيد طابع أو نقاط أو كاشباك بأمان فالسيرفر مع كود PIN لكل موظف.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          {["طوابع", "نقاط + مستويات", "كاشباك 5%"].map((pill) => (
            <span
              key={pill}
              style={{
                backgroundColor: "#FFFFFF",
                border: "1.5px solid #E2E8F0",
                color: NAVY,
                padding: "10px 20px",
                borderRadius: 14,
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Left side: Animated Digital Loyalty Card */}
      <div
        style={{
          width: 470,
          backgroundColor: "#FFFFFF",
          borderRadius: 34,
          overflow: "hidden",
          boxShadow: "0 28px 65px -20px rgba(23,36,59,0.3)",
          border: "1.5px solid #E2E8F0",
        }}
      >
        <div style={{ backgroundColor: NAVY, padding: 30, color: "#FFFFFF" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 16, color: "rgba(255,255,255,0.7)" }}>مقهى مختص</div>
              <div style={{ fontSize: 26, fontWeight: 700 }}>مقهى دار القهوة</div>
            </div>
            <div
              style={{
                backgroundColor: ORANGE,
                padding: "6px 16px",
                borderRadius: 999,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              <span style={{ fontFamily: latinFont }}>{filledCount} / 8</span>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 14,
              marginTop: 26,
            }}
          >
            {Array.from({ length: 8 }).map((_, idx) => {
              const isFilled = idx < filledCount;
              const isNewest = idx === filledCount - 1 && filledCount > 5;
              const stampSpring = isNewest
                ? spring({
                    frame: Math.max(0, frame - (filledCount === 6 ? 28 : filledCount === 7 ? 52 : 76)),
                    fps,
                    config: { damping: 10, stiffness: 180 },
                  })
                : 1;

              return (
                <div
                  key={idx}
                  style={{
                    height: 76,
                    borderRadius: 18,
                    backgroundColor: isFilled
                      ? rewardReady
                        ? SUCCESS
                        : ORANGE
                      : "rgba(255,255,255,0.08)",
                    border: isFilled ? "none" : "2px dashed rgba(255,255,255,0.28)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#FFFFFF",
                    transform: `scale(${stampSpring})`,
                  }}
                >
                  {isFilled ? "✓" : idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#FFFFFF",
          }}
        >
          <div>
            <div style={{ fontSize: 15, color: MUTED }}>الهدية</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: NAVY }}>قهوة مختصة فابور</div>
          </div>

          {rewardReady ? (
            <div
              style={{
                transform: `scale(${rewardScale})`,
                backgroundColor: SUCCESS,
                color: "#FFFFFF",
                padding: "10px 18px",
                borderRadius: 14,
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              هديتك واجدة!
            </div>
          ) : (
            <div
              style={{
                backgroundColor: CANVAS,
                color: NAVY,
                padding: "10px 18px",
                borderRadius: 14,
                fontSize: 17,
                fontWeight: 600,
              }}
            >
              باقي {8 - filledCount}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene4RetentionCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ctaScale = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 14, stiffness: 130 },
  });
  const notifY = interpolate(frame, [10, 34], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NAVY,
        direction: "rtl",
        fontFamily: arabicFont,
        opacity: enterOpacity,
        padding: 56,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 48,
      }}
    >
      {/* Right side: Retention + Final CTA */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <LogoMark size={52} light />
          <span style={{ color: "#FFFFFF", fontSize: 28, fontWeight: 700 }}>لمسة كارد</span>
        </div>

        <h2 style={{ margin: 0, fontSize: 48, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.25 }}>
          رجّع الزبناء الغائبين تلقائياً وزيد مبيعات محلك
        </h2>

        <p style={{ margin: 0, fontSize: 22, color: "rgba(255,255,255,0.78)", lineHeight: 1.5 }}>
          تذكيرات عيد الميلاد، عروض الرجوع بعد 30 يوم، ورسائل WhatsApp Business الرسمية.
        </p>

        <div
          style={{
            transform: `scale(${ctaScale})`,
            transformOrigin: "right center",
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 14,
            backgroundColor: ORANGE,
            color: "#FFFFFF",
            padding: "16px 32px",
            borderRadius: 20,
            fontSize: 24,
            fontWeight: 700,
            boxShadow: "0 16px 40px -10px rgba(244,122,56,0.55)",
          }}
        >
          <span>صايب بطاقة محلك فأقل من 5 دقائق</span>
        </div>
      </div>

      {/* Left side: Customer photo + WhatsApp notification overlay */}
      <div
        style={{
          width: 520,
          height: 540,
          position: "relative",
          borderRadius: 34,
          overflow: "hidden",
          border: "3px solid rgba(255,255,255,0.16)",
        }}
      >
        <Img
          src={staticFile("images/customer-retention.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 24,
            right: 24,
            backgroundColor: "rgba(255,255,255,0.96)",
            borderRadius: 22,
            padding: 20,
            boxShadow: "0 20px 45px rgba(0,0,0,0.28)",
            transform: `translateY(${notifY}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: SUCCESS }}>
              WhatsApp Business · مقهى دار القهوة
            </span>
            <span style={{ fontFamily: latinFont, fontSize: 14, color: MUTED }}>الآن</span>
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 19, fontWeight: 600, color: NAVY }}>
            توحشناك أمين! بقى ليك غير طابع واحد وتاخد قهوتك الجّاية فابور.
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const LamsaExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY }}>
      <Sequence from={0} durationInFrames={105} premountFor={15}>
        <Scene1Intro />
      </Sequence>
      <Sequence from={105} durationInFrames={120} premountFor={15}>
        <Scene2QrScan />
      </Sequence>
      <Sequence from={225} durationInFrames={120} premountFor={15}>
        <Scene3LoyaltyCard />
      </Sequence>
      <Sequence from={345} durationInFrames={105} premountFor={15}>
        <Scene4RetentionCta />
      </Sequence>
    </AbsoluteFill>
  );
};
