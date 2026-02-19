"use client";

import { useEffect, useState } from "react";

export default function DocumentHeader() {
  const [dateText, setDateText] = useState<string>("");

  useEffect(() => {
    setDateText(new Date().toLocaleString("en-GB"));
  }, []);

  return (
    <div className="h-[18%] shrink-0 w-full flex items-center justify-around">
      <div className="w-[30%] h-full flex flex-col items-center justify-center text-center font-serif">
        <div className="w-full h-[1px] bg-black scale-y-50" />
        <h4 className="text-[clamp(14px,1.4vw,20px)] my-1">KEMO MATEC DOOEL</h4>
        <div className="w-full h-[1px] bg-black scale-y-50" />
      </div>

      <img
        src="/assets/logo.png"
        alt="logo"
        className="w-[min(200px,18vw)] max-h-[165px] object-contain"
      />

      <div className="w-[37%] h-full flex flex-col items-center justify-center text-center font-serif">
        <div className="w-full h-[1px] bg-black scale-y-50" />
        <p className="text-[clamp(14px,1.5vw,22px)] my-1">
          DATA:&nbsp;&nbsp;&nbsp;&nbsp;<span>{dateText}</span>
        </p>
        <div className="w-full h-[1px] bg-black scale-y-50" />
      </div>
    </div>
  );
}