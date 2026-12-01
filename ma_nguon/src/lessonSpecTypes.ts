import { ClozeSpec, LessonCode, RecallPair } from './StoryShell';

export interface LabPreset {
  id: 'a' | 'b';
  label: string;
  params: Record<string, number>;
  missionLabel: string;
  reaction: string;
}

export interface QuickCalcSpec {
  prompt: string;
  options: string[];
  correct: number;
  feedback: string;
}

export interface LabStorySpec {
  code: LessonCode;
  labCode: string; // e.g., 'ML07'
  title: string;
  stageTitle: string;
  warmupHint?: string;
  quickCalc?: QuickCalcSpec;
  introBeats: [
    { who: 'linh' | 'ban'; text: string; note: string },
    { who: 'linh' | 'ban'; text: string; note: string },
  ];
  predictQuestion: string;
  predictOptions: string[];
  predictCorrect: number;
  predictTruth: string;
  playIntro: string;
  presets: [LabPreset, LabPreset];
  playSolvedTitle: string;
  playSolvedSummary: string;
  choiceHint: string;
  choiceIntro: string;
  cloze: ClozeSpec;
  choiceSolvedTitle: string;
  choiceSolvedSummary: string;
  choiceSolvedSteps: [string, string, string];
  recall: RecallPair[];
  debriefTitle: string;
  takeaways: { title: string; body: string }[];
  formulaLabel: string;
  formulaText: string;
  llmBridge?: string;
  nextCode: LessonCode;
}
