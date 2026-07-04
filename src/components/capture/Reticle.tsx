"use client";

export function Reticle() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
      {/* Outer circle */}
      <div className="w-[30px] h-[30px] rounded-full border-2 border-white/60 flex items-center justify-center">
        {/* Inner dot */}
        <div className="w-1 h-1 rounded-full bg-white/80" />
      </div>
    </div>
  );
}
