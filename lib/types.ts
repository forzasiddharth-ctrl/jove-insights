export type Status = "on-track" | "falling-behind" | "at-risk";

export interface Video {
  id: string;
  title: string;
  courseId: string;
  /** Total runtime in seconds. */
  durationSec: number;
  /** The concept / technique this protocol teaches — drives concept mastery. */
  concept: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  videoIds: string[];
}

export interface StudentVideo {
  videoId: string;
  /** 0–100, share of the protocol the student has watched. */
  watchPct: number;
  /** 0–100, or null if they have not attempted the quiz yet. */
  quizScore: number | null;
  /** ISO date of last activity on this video, or null if not started. */
  lastWatched: string | null;
}

export interface Student {
  id: string;
  name: string;
  courseId: string;
  videos: StudentVideo[];
  // Derived, precomputed for the roster table.
  avgWatch: number;
  avgQuiz: number;
  lastActive: string;
  status: Status;
}

export interface DropoffPoint {
  /** Elapsed seconds into the video. */
  sec: number;
  /** mm:ss label. */
  label: string;
  /** % of students still watching at this point. */
  retention: number;
}

export interface ConceptMastery {
  concept: string;
  /** Average quiz score across students for videos teaching this concept. */
  avgScore: number;
  /** Number of graded attempts behind the average. */
  attempts: number;
}

export interface MonthPoint {
  month: string; // "Jul"
  fullMonth: string; // "Jul 2025"
  activeUsers: number;
  watchHours: number;
}

export interface DepartmentUsage {
  department: string;
  activeUsers: number;
  watchHours: number;
  licensedTitles: number;
  usedTitles: number;
}

export interface SubjectUsage {
  subject: string;
  usagePct: number;
  licensedTitles: number;
}

export interface LibrarianData {
  totalActiveUsers: number;
  totalWatchHours: number;
  licensedUsedPct: number;
  yoyGrowthPct: number;
  trend: MonthPoint[];
  departments: DepartmentUsage[];
  subjects: SubjectUsage[];
  renewalHighlights: string[];
}
