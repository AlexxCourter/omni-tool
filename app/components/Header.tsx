"use client";

import React from "react";
import type { View } from "../types";

export default function Header({
  view,
  setView,
}: {
  view: View;
  setView: React.Dispatch<React.SetStateAction<View>>;
}) {
  return (
    <header className="w-full border-b py-3 px-3 sm:px-6 flex items-center gap-2 sm:gap-4">
      <div className="shrink-0 whitespace-nowrap font-bold text-lg flex items-center gap-2">
        <img src="/omni-tool-logo-2.png" alt="OMNI-TOOL logo" className="logo-img" onClick={() => setView("dashboard")} style={{ cursor: "pointer" }} />
        <span className="whitespace-nowrap" onClick={() => setView("dashboard")} style={{ cursor: "pointer" }}>OMNI-TOOL</span>
      </div>

      <div className="min-w-0 flex-1 flex justify-center">
        <select
          aria-label="Select mini app"
          value={view}
          onChange={(e) => setView(e.target.value as View)}
          className="w-full min-w-0 max-w-full px-3 py-1 border rounded mini-app-select sm:w-auto"
        >
          <option value="dashboard">Dashboard</option>
          
          <optgroup label="Omni-tools">
            <option value="calculator">Calculator</option>
            <option value="quicktable">Quick Table</option>
            <option value="counter">Counter</option>
            <option value="notebook">Notebook</option>
            <option value="flashcards">Flashcards</option>
            <option value="quickmarks">Quickmarks</option>
            <option value="budget">Budget</option>
            <option value="worldclock">World Clock</option>
            <option value="imageconvert">Image Converter</option>
            <option value="measurement">Measurement Converter</option>
          </optgroup>

          <optgroup label="Omni-Games">
            <option value="checkers">Checkers</option>
            <option value="chess">Chess</option>
            <option value="dice">Dice</option>
            <option value="blackjack">Blackjack</option>
            <option value="backgammon">Backgammon</option>
            <option value="memoji">Memoji</option>
            <option value="soundboard">Soundboard</option>
            <option value="wisdomcube">Wisdom Cube</option>
            <option value="omnipet">Omni-pet</option>
            <option value="omniwheel">Omni Wheel</option>
          </optgroup>

          <optgroup label="Artist Pack">
            <option value="colorpicker">Color Picker</option>
            <option value="contrast">Contrast Checker</option>
            <option value="referenceboard">Reference Board</option>
            <option value="sketch">Sketch Pad</option>
            <option value="gridoverlay">Grid Overlay</option>
            <option value="value">Value Checker</option>
          </optgroup>

          <optgroup label="Financial Planning">
            <option value="savings">Savings Growth</option>
            <option value="loan">Loan Calculator</option>
            <option value="roi">ROI Calculator</option>
          </optgroup>

          <optgroup label="Fitness Pack">
            <option value="exerciseplan">Exercise Plan</option>
            <option value="dietplan">Diet Plan</option>
          </optgroup>

          <optgroup label="Web Development">
            <option value="buttongen">Button Generator</option>
            <option value="calendarinvite">Calendar Invite Builder</option>
            <option value="socialsharebuilder">Social Share Builder</option>
            <option value="gradientdesigner">Gradient Designer</option>
            <option value="gridflexsandbox">Grid/Flex Sandbox</option>
          </optgroup>
        </select>
      </div>

      <div className="hidden shrink-0 opacity-60 text-sm sm:block">mini-apps</div>
    </header>
  );
}
