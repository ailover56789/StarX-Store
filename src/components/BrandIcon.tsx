import React from "react";

interface BrandIconProps {
  name: string;
  accentColor?: string;
}

export function BrandIcon({ name, accentColor = "#6366f1" }: BrandIconProps) {
  const n = name.toLowerCase();

  // Netflix
  if (n.includes("netflix")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-black border border-red-900/60 flex items-center justify-center shrink-0 shadow-lg shadow-red-950/40">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="Netflix">
          <path fill="#b1060f" d="M5 2h3.5l5 12.5V2H17v20h-3.4L8.5 9.2V22H5V2z" />
          <path fill="#e50914" d="M5 2h3.5L17 22h-3.4L5 2z" />
        </svg>
      </div>
    );
  }

  // YouTube
  if (n.includes("youtube")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#ff0000]/15 border border-red-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="YouTube">
          <path
            fill="#ff0000"
            d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8z"
          />
          <path fill="#ffffff" d="M9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
        </svg>
      </div>
    );
  }

  // Amazon Prime Video
  if (n.includes("prime")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#00a8e1]/15 border border-sky-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="Prime Video">
          <text
            x="12"
            y="12"
            textAnchor="middle"
            fill="#00a8e1"
            fontSize="6.2"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            prime
          </text>
          <path
            fill="none"
            stroke="#00a8e1"
            strokeWidth="1.8"
            strokeLinecap="round"
            d="M5 15.5c3.8 2.8 10.2 2.8 14 0"
          />
          <path fill="#00a8e1" d="M17.4 14.7l2.1.4-1.2 1.8z" />
        </svg>
      </div>
    );
  }

  // Spotify
  if (n.includes("spotify")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#1db954]/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="Spotify">
          <circle cx="12" cy="12" r="10.5" fill="#1db954" />
          <path
            fill="none"
            stroke="#0b0f14"
            strokeWidth="1.8"
            strokeLinecap="round"
            d="M6.8 9.2c3.5-1.1 7.6-.8 10.6.9M7.6 12.6c2.9-.8 6.2-.6 8.8.8M8.4 15.8c2.2-.6 4.7-.4 6.7.7"
          />
        </svg>
      </div>
    );
  }

  // ChatGPT / OpenAI
  if (n.includes("chatgpt") || n.includes("openai")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#10a37f]/15 border border-teal-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="ChatGPT">
          <circle cx="12" cy="12" r="10" fill="#10a37f" />
          <path
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinejoin="round"
            d="M12 6.5l4.8 2.8v5.4L12 17.5l-4.8-2.8V9.3L12 6.5z"
          />
          <circle cx="12" cy="12" r="2.1" fill="#ffffff" />
        </svg>
      </div>
    );
  }

  // Canva
  if (n.includes("canva")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#00c4cc] to-[#7d2ae8] flex items-center justify-center shrink-0 shadow-md">
        <span className="text-white font-serif italic font-bold text-xl leading-none">
          C
        </span>
      </div>
    );
  }

  // Disney+ Hotstar
  if (n.includes("hotstar") || n.includes("disney")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#0e2a47] border border-blue-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="Disney+ Hotstar">
          <path
            fill="#38bdf8"
            d="M12 2.5l2.2 6.1 6.4.2-5 3.9 1.8 6.2-5.4-3.7-5.4 3.7 1.8-6.2-5-3.9 6.4-.2L12 2.5z"
          />
        </svg>
      </div>
    );
  }

  // NordVPN
  if (n.includes("nordvpn") || n.includes("vpn")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#4687ff]/15 border border-blue-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="NordVPN">
          <path
            fill="#4687ff"
            d="M12 3l8 3.2v5.4c0 4.6-3.3 8.4-8 9.9-4.7-1.5-8-5.3-8-9.9V6.2L12 3z"
          />
          <path
            fill="#ffffff"
            d="M7.5 14.5l2.8-4.5 1.7 2.4 1.9-3.1 2.6 5.2h-9z"
          />
        </svg>
      </div>
    );
  }

  // Xbox Game Pass
  if (n.includes("xbox")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#107c10]/20 border border-green-500/40 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="Xbox">
          <circle cx="12" cy="12" r="9.5" fill="#107c10" />
          <path
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            d="M6.8 6.8c3.2 2.5 7.2 6.8 9.2 10.6M17.2 6.8C14 9.3 10 13.6 8 17.4"
          />
        </svg>
      </div>
    );
  }

  // Adobe Creative Cloud
  if (n.includes("adobe")) {
    return (
      <div className="h-12 w-12 rounded-xl bg-[#fa0f00] flex items-center justify-center shrink-0 shadow-md shadow-red-900/40">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-label="Adobe">
          <path fill="#ffffff" d="M13.9 4H20v16l-6.1-16zM10.1 4H4v16L10.1 4zM12 10l3.7 10h-2.5l-1.1-3.1H9.7L12 10z" />
        </svg>
      </div>
    );
  }

  // Fallback icon for any custom products added via Admin Panel
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 font-extrabold text-white text-sm shadow-md"
      style={{ backgroundColor: accentColor }}
    >
      {initials || "SX"}
    </div>
  );
}
