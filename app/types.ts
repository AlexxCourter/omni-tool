export interface Note {
  id: string;
  title: string;
  dateCreated: string; // ISO
  noteContent: string;
  tags: string[];
}

export interface NoteBook {
  id: string;
  title: string;
  dateCreated: string;
  color?: string;
  notes: Note[];
}

export type View =
  | "dashboard"
  | "calculator"
  | "quicktable"
  | "notebook"
  | "flashcards"
  | "counter"
  | "dice"
  | "blackjack"
  | "backgammon"
  | "worldclock"
  | "quickmarks"
  | "soundboard"
  | "memoji"
  | "budget"
  | "checkers"
  | "chess"
  | "wisdomcube"
  | "omnipet"
  | "omniwheel"
  | "colorpicker"
  | "contrast"
  | "referenceboard"
  | "sketch"
  | "gridoverlay"
  | "value"
  | "savings"
  | "loan"
  | "roi"
  | "exerciseplan"
  | "dietplan"
  | "imageconvert"
  | "buttongen"
  | "calendarinvite"
  | "socialsharebuilder"
  | "gridflexsandbox"
  | "measurement"
  | "gradientdesigner";
