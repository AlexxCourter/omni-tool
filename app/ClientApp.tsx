"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Header from "./components/Header";
import Calculator from "./components/Calculator";
import NotebookApp from "./components/Notebook";
import Flashcards from "./components/Flashcards";
import Counter from "./components/Counter";
import Dice from "./components/Dice";
import Blackjack from "./components/Blackjack";
import Backgammon from "./components/Backgammon";
import WorldClock from "./components/WorldClock";
import Dashboard from "./components/Dashboard";
import Quickmarks from "./components/Quickmarks";
import BottomQuickMenu from "./components/BottomQuickMenu";
import Soundboard from "./components/Soundboard";
import Memoji from "./components/Memoji";
import SavingsGrowth from "./components/finance/SavingsGrowth";
import LoanCalculator from "./components/finance/LoanCalculator";
import ROICalculator from "./components/finance/ROICalculator";
import Budget from "./components/Budget";
import Checkers from "./components/Checkers";
import ChessComponent from "./components/Chess";
import WisdomCube from "./components/WisdomCube";
import OmniPet from "./components/OmniPet";
import OmniWheel from "./components/OmniWheel";
import ColorPicker from "./components/ColorPicker";
import ContrastChecker from "./components/ContrastChecker";
import SketchPad from "./components/SketchPad";
import GridOverlay from "./components/GridOverlay";
import ValueChecker from "./components/ValueChecker";
import ExercisePlan from "./components/ExercisePlan";
import DietPlan from "./components/DietPlan";
import ImageConverter from "./components/ImageConverter";
import ButtonGenerator from "./components/ButtonGenerator";
import CalendarInviteBuilder from "./components/CalendarInviteBuilder";
import SocialShareBuilder from "./components/SocialShareBuilder";
import GradientDesigner from "./components/GradientDesigner";
import GridFlexSandbox from "./components/GridFlexSandbox";
import MeasurementConverter from "./components/MeasurementConverter";
import QuickTable from "./components/QuickTable";
import ReferenceBoard from "./components/ReferenceBoard";
import type { View } from "./types";

export default function ClientApp({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>("dashboard");
  const pathname = usePathname();
  const router = useRouter();
  const isStandalonePage = [
    "/terms-of-use",
    "/privacy-policy",
    "/about-us",
    "/contact",
  ].includes(pathname);

  if (isStandalonePage) {
    const setLegalPageView: React.Dispatch<React.SetStateAction<View>> = (nextView) => {
      setView(nextView);
      router.push("/");
    };

    return (
      <div className="min-h-screen flex flex-col">
        <Header view={view} setView={setLegalPageView} />
        <div className="flex-1 flex flex-col">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header view={view} setView={setView} />
      <main className="flex-1 p-6">
        <div className={`${view === "referenceboard" ? "max-w-6xl" : "max-w-4xl"} mx-auto`}>
          {view === "dashboard" && <Dashboard setView={setView} />}
          {view === "calculator" && <Calculator />}
          {view === "quicktable" && <QuickTable setView={setView} />}
          {view === "notebook" && <NotebookApp />}
          {view === "flashcards" && <Flashcards />}
          {view === "counter" && <Counter />}
          {view === "dice" && <Dice />}
          {view === "blackjack" && <Blackjack />}
          {view === "backgammon" && <Backgammon />}
          {view === "quickmarks" && <Quickmarks />}
          {view === "soundboard" && <Soundboard />}
          {view === "memoji" && <Memoji />}
          {view === "savings" && <SavingsGrowth />}
          {view === "loan" && <LoanCalculator />}
          {view === "roi" && <ROICalculator />}
          {view === "budget" && <Budget />}
          {view === "checkers" && <Checkers />}
          {view === "chess" && <ChessComponent />}
          {view === "wisdomcube" && <WisdomCube />}
          {view === "omnipet" && <OmniPet />}
          {view === "omniwheel" && <OmniWheel />}
          {view === "colorpicker" && <ColorPicker />}
          {view === "contrast" && <ContrastChecker />}
          {view === "referenceboard" && <ReferenceBoard />}
          {view === "sketch" && <SketchPad />}
          {view === "gridoverlay" && <GridOverlay />}
          {view === "value" && <ValueChecker />}
          {view === "worldclock" && <WorldClock />}
          {view === "exerciseplan" && <ExercisePlan />}
          {view === "dietplan" && <DietPlan />}
          {view === "imageconvert" && <ImageConverter />}
          {view === "buttongen" && <ButtonGenerator />}
          {view === "calendarinvite" && <CalendarInviteBuilder />}
          {view === "socialsharebuilder" && <SocialShareBuilder />}
          {view === "gradientdesigner" && <GradientDesigner />}
          {view === "gridflexsandbox" && <GridFlexSandbox />}
          {view === "measurement" && <MeasurementConverter />}
        </div>
      </main>
      <BottomQuickMenu setView={setView} />
    </div>
  );
}
