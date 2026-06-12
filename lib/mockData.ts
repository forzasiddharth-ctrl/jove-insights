import type {
  Course,
  Video,
  Student,
  StudentVideo,
  Status,
  DropoffPoint,
  ConceptMastery,
  LibrarianData,
  MonthPoint,
  DepartmentUsage,
  SubjectUsage,
} from "./types";

/* -------------------------------------------------------------------------- */
/*  Seeded PRNG — everything below is deterministic so the demo never shifts   */
/*  between reloads. No localStorage, no Date.now(); state lives only in React.*/
/* -------------------------------------------------------------------------- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Roughly-normal sample in [0,1] via averaging — good for believable spreads. */
function bell(rng: () => number, samples = 3) {
  let s = 0;
  for (let i = 0; i < samples; i++) s += rng();
  return s / samples;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function round(n: number, dp = 0) {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

/** The single fixed "now" for the demo, so date math is stable. */
export const TODAY = new Date("2026-06-12T12:00:00Z");

/* -------------------------------------------------------------------------- */
/*  Catalog: courses + JoVE-style protocol videos                              */
/* -------------------------------------------------------------------------- */

interface VideoSeed {
  title: string;
  concept: string;
  durationSec: number;
  difficulty: number; // 0 (easy) → 1 (hard); shapes drop-off + quiz scores
}

interface CourseSeed {
  code: string;
  name: string;
  department: string;
  roster: number;
  videos: VideoSeed[];
}

const COURSE_SEEDS: CourseSeed[] = [
  {
    code: "BIOL 301",
    name: "Molecular Techniques",
    department: "Biology",
    roster: 34,
    videos: [
      { title: "Western Blotting: Protein Transfer & Detection", concept: "Protein Transfer", durationSec: 14 * 60 + 20, difficulty: 0.82 },
      { title: "PCR Setup and Optimization", concept: "Thermocycling", durationSec: 11 * 60 + 5, difficulty: 0.55 },
      { title: "Agarose Gel Electrophoresis of DNA", concept: "Nucleic Acid Separation", durationSec: 9 * 60 + 40, difficulty: 0.4 },
      { title: "Aseptic Technique in Cell Culture", concept: "Sterile Technique", durationSec: 12 * 60 + 30, difficulty: 0.6 },
      { title: "Micropipetting Fundamentals", concept: "Liquid Handling", durationSec: 7 * 60 + 15, difficulty: 0.22 },
    ],
  },
  {
    code: "CHEM 210",
    name: "Organic Lab",
    department: "Chemistry",
    roster: 29,
    videos: [
      { title: "Recrystallization & Compound Purification", concept: "Purification", durationSec: 10 * 60 + 10, difficulty: 0.5 },
      { title: "Thin-Layer Chromatography (TLC)", concept: "Chromatography", durationSec: 8 * 60 + 25, difficulty: 0.45 },
      { title: "Fractional Distillation Techniques", concept: "Separation", durationSec: 13 * 60 + 50, difficulty: 0.7 },
      { title: "Reflux and Controlled Heating Methods", concept: "Reaction Setup", durationSec: 9 * 60 + 5, difficulty: 0.38 },
    ],
  },
  {
    code: "NURS 220",
    name: "Clinical Skills",
    department: "Nursing",
    roster: 31,
    videos: [
      { title: "Aseptic Technique for Wound Care", concept: "Infection Control", durationSec: 10 * 60 + 40, difficulty: 0.48 },
      { title: "Intravenous (IV) Catheter Insertion", concept: "Venous Access", durationSec: 12 * 60 + 15, difficulty: 0.78 },
      { title: "Vital Signs Assessment", concept: "Patient Assessment", durationSec: 8 * 60 + 50, difficulty: 0.3 },
      { title: "Medication Administration: Injections", concept: "Medication Safety", durationSec: 11 * 60 + 30, difficulty: 0.58 },
    ],
  },
];

const FIRST_NAMES = [
  "Ava", "Liam", "Sofia", "Noah", "Maya", "Ethan", "Priya", "Lucas", "Chloe",
  "Mateo", "Hannah", "Omar", "Isabella", "Jordan", "Aisha", "Daniel", "Grace",
  "Wei", "Olivia", "Diego", "Zara", "Caleb", "Nina", "Ibrahim", "Emma", "Kenji",
  "Layla", "Marcus", "Yara", "Tobias", "Elena", "Raj", "Fiona", "Samuel",
  "Amara", "Leo", "Tessa", "Hugo", "Nadia", "Owen",
];
const LAST_NAMES = [
  "Patel", "Nguyen", "Kim", "Garcia", "Okafor", "Rossi", "Cohen", "Larsson",
  "Mwangi", "Schmidt", "Haddad", "Silva", "Andersson", "Chen", "Brooks",
  "Novak", "Reyes", "Khan", "Ferreira", "Sato", "Adeyemi", "Müller", "Costa",
  "Singh", "Walsh", "Park", "Ibrahim", "Romano", "Dlamini", "Hoffman",
  "Tanaka", "Mensah", "Petrov", "Flores", "Bauer", "Yamamoto", "Lindqvist",
  "Abara", "Quinn", "Vargas",
];

function fmtClock(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = Math.round(totalSec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function isoDaysAgo(days: number) {
  const d = new Date(TODAY);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function statusFromAverages(avgWatch: number, avgQuiz: number): Status {
  if (avgWatch < 45 || avgQuiz < 55) return "at-risk";
  if (avgWatch < 72 || avgQuiz < 70) return "falling-behind";
  return "on-track";
}

/* -------------------------------------------------------------------------- */
/*  Build the catalog + student rosters                                        */
/* -------------------------------------------------------------------------- */

function buildCatalog() {
  const courses: Course[] = [];
  const videos: Video[] = [];
  const videoSeedById = new Map<string, VideoSeed>();
  const studentsByCourse: Record<string, Student[]> = {};

  COURSE_SEEDS.forEach((cs, ci) => {
    const courseId = cs.code.toLowerCase().replace(/\s+/g, "-");
    const videoIds: string[] = [];

    cs.videos.forEach((vs, vi) => {
      const id = `${courseId}-v${vi + 1}`;
      videoIds.push(id);
      videos.push({
        id,
        title: vs.title,
        courseId,
        durationSec: vs.durationSec,
        concept: vs.concept,
      });
      videoSeedById.set(id, vs);
    });

    courses.push({
      id: courseId,
      code: cs.code,
      name: cs.name,
      department: cs.department,
      videoIds,
    });

    // Roster — each student belongs to an engagement tier. Most of the class
    // is doing well, with a believable minority falling behind or at risk.
    const rng = mulberry32(1000 + ci * 97);
    const students: Student[] = [];
    for (let si = 0; si < cs.roster; si++) {
      const r = rng();
      // ~62% strong, ~24% middling, ~14% struggling.
      const tier =
        r < 0.64
          ? { wCenter: 90, qCenter: 87, spread: 12, quizP: 0.96, skip: 0.0, recency: 22 }
          : r < 0.86
          ? { wCenter: 75, qCenter: 69, spread: 17, quizP: 0.91, skip: 0.04, recency: 46 }
          : { wCenter: 42, qCenter: 47, spread: 22, quizP: 0.72, skip: 0.16, recency: 82 };

      const fn = FIRST_NAMES[(ci * 13 + si * 7) % FIRST_NAMES.length];
      const ln = LAST_NAMES[(ci * 17 + si * 11 + 3) % LAST_NAMES.length];

      const sv: StudentVideo[] = [];
      cs.videos.forEach((vs, vi) => {
        const vid = `${courseId}-v${vi + 1}`;
        // A few hard protocols go untouched by less-engaged students.
        if (rng() < tier.skip * (0.5 + vs.difficulty)) {
          sv.push({ videoId: vid, watchPct: 0, quizScore: null, lastWatched: null });
          return;
        }
        const watchPct = round(
          clamp(
            tier.wCenter - vs.difficulty * 12 + (bell(rng, 2) - 0.5) * tier.spread,
            8,
            100
          )
        );
        const tookQuiz = watchPct > 28 && rng() < tier.quizP;
        const quizScore = tookQuiz
          ? round(
              clamp(
                tier.qCenter - vs.difficulty * 14 + (bell(rng, 2) - 0.5) * tier.spread,
                20,
                100
              )
            )
          : null;
        const daysAgo = Math.round(2 + rng() * tier.recency);
        sv.push({
          videoId: vid,
          watchPct,
          quizScore,
          lastWatched: isoDaysAgo(daysAgo),
        });
      });

      const watched = sv.filter((v) => v.watchPct > 0);
      const quizzed = sv.filter((v) => v.quizScore != null);
      const avgWatch = watched.length
        ? round(watched.reduce((a, v) => a + v.watchPct, 0) / watched.length)
        : 0;
      const avgQuiz = quizzed.length
        ? round(quizzed.reduce((a, v) => a + (v.quizScore || 0), 0) / quizzed.length)
        : 0;
      const lastDates = sv
        .map((v) => v.lastWatched)
        .filter((d): d is string => !!d)
        .sort();
      const lastActive = lastDates.length
        ? lastDates[lastDates.length - 1]
        : isoDaysAgo(95 + Math.round(rng() * 20));

      students.push({
        id: `${courseId}-s${si + 1}`,
        name: `${fn} ${ln}`,
        courseId,
        videos: sv,
        avgWatch,
        avgQuiz,
        lastActive,
        status: statusFromAverages(avgWatch, avgQuiz),
      });
    }
    studentsByCourse[courseId] = students;
  });

  return { courses, videos, videoSeedById, studentsByCourse };
}

const catalog = buildCatalog();

export const COURSES: Course[] = catalog.courses;
export const VIDEOS: Video[] = catalog.videos;
const STUDENTS_BY_COURSE = catalog.studentsByCourse;
const VIDEO_SEED = catalog.videoSeedById;

export const ALL_STUDENTS: Student[] = Object.values(STUDENTS_BY_COURSE).flat();

export function getCourse(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function getVideo(videoId: string): Video | undefined {
  return VIDEOS.find((v) => v.id === videoId);
}

export function videosForCourse(courseId: string): Video[] {
  return VIDEOS.filter((v) => v.courseId === courseId);
}

export function studentsForCourse(courseId: string): Student[] {
  return STUDENTS_BY_COURSE[courseId] ?? [];
}

export function clockLabel(totalSec: number): string {
  return fmtClock(totalSec);
}

/* -------------------------------------------------------------------------- */
/*  Drop-off curve — natural decline with one or two sharper cliffs            */
/* -------------------------------------------------------------------------- */

export function dropoffForVideo(videoId: string): DropoffPoint[] {
  const video = getVideo(videoId);
  const seed = VIDEO_SEED.get(videoId);
  if (!video || !seed) return [];

  // Deterministic per video.
  const rng = mulberry32(
    Array.from(videoId).reduce((a, c) => a + c.charCodeAt(0), 7) * 131
  );

  const STEPS = 26;
  const points: DropoffPoint[] = [];

  // Two cliffs: one early-ish, one late; harder videos drop sooner & steeper.
  const cliff1 = 0.18 + rng() * 0.12;
  const cliff2 = 0.62 + rng() * 0.16;
  const cliff1Depth = 6 + seed.difficulty * 14 + rng() * 5;
  const cliff2Depth = 4 + seed.difficulty * 9 + rng() * 4;

  let retention = 100;
  for (let i = 0; i <= STEPS; i++) {
    const frac = i / STEPS;
    if (i > 0) {
      // Gentle baseline attrition every step.
      retention -= 0.7 + seed.difficulty * 0.9 + rng() * 0.7;
      // Cliffs.
      const prevFrac = (i - 1) / STEPS;
      if (prevFrac < cliff1 && frac >= cliff1) retention -= cliff1Depth;
      if (prevFrac < cliff2 && frac >= cliff2) retention -= cliff2Depth;
    }
    retention = clamp(retention, 22, 100);
    const sec = Math.round(frac * video.durationSec);
    points.push({
      sec,
      label: fmtClock(sec),
      retention: round(retention),
    });
  }
  return points;
}

/* -------------------------------------------------------------------------- */
/*  Concept mastery — quiz performance grouped by concept across a student set */
/* -------------------------------------------------------------------------- */

export function conceptMastery(students: Student[]): ConceptMastery[] {
  const byConcept = new Map<string, { sum: number; n: number }>();
  for (const s of students) {
    for (const sv of s.videos) {
      if (sv.quizScore == null) continue;
      const v = getVideo(sv.videoId);
      if (!v) continue;
      const agg = byConcept.get(v.concept) ?? { sum: 0, n: 0 };
      agg.sum += sv.quizScore;
      agg.n += 1;
      byConcept.set(v.concept, agg);
    }
  }
  return Array.from(byConcept.entries())
    .map(([concept, { sum, n }]) => ({
      concept,
      avgScore: round(sum / n),
      attempts: n,
    }))
    .sort((a, b) => a.avgScore - b.avgScore);
}

/* -------------------------------------------------------------------------- */
/*  Librarian dataset — institution-wide, deterministic                        */
/* -------------------------------------------------------------------------- */

function buildLibrarianData(): LibrarianData {
  const rng = mulberry32(424242);

  const DEPARTMENTS = [
    { department: "Biology", base: 980, licensed: 120, intensity: 1.0 },
    { department: "Chemistry", base: 760, licensed: 95, intensity: 0.92 },
    { department: "Nursing", base: 870, licensed: 80, intensity: 1.05 },
    { department: "Engineering", base: 540, licensed: 70, intensity: 0.7 },
    { department: "Physics", base: 360, licensed: 55, intensity: 0.62 },
    { department: "Psychology", base: 410, licensed: 60, intensity: 0.74 },
  ];

  const departments: DepartmentUsage[] = DEPARTMENTS.map((d) => {
    const activeUsers = Math.round(d.base * (0.92 + rng() * 0.16));
    const watchHours = Math.round(activeUsers * (2.0 + d.intensity * 1.6 + rng() * 0.6));
    const usedTitles = Math.round(
      d.licensed * clamp(0.45 + d.intensity * 0.4 + rng() * 0.1, 0.3, 0.95)
    );
    return {
      department: d.department,
      activeUsers,
      watchHours,
      licensedTitles: d.licensed,
      usedTitles,
    };
  }).sort((a, b) => b.watchHours - a.watchHours);

  const totalActiveUsers = departments.reduce((a, d) => a + d.activeUsers, 0);
  const totalWatchHours = departments.reduce((a, d) => a + d.watchHours, 0);
  const totalLicensed = departments.reduce((a, d) => a + d.licensedTitles, 0);
  const totalUsed = departments.reduce((a, d) => a + d.usedTitles, 0);
  const licensedUsedPct = round((totalUsed / totalLicensed) * 100);

  // 12-month trend, Jul 2025 → Jun 2026, upward with academic seasonality.
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const seasonal = [1.0, 1.02, 1.04, 0.78, 0.6, 0.72, 0.4, 0.55, 1.18, 1.22, 1.1, 0.85];
  // index 0 = Jul. Map calendar month → seasonal multiplier.
  const trend: MonthPoint[] = [];
  const startMonth = 6; // Jul (0-based)
  const startYear = 2025;
  const baseMAU = totalActiveUsers * 0.72;
  let deseasonFirst = 0;
  let deseasonLast = 0;
  for (let i = 0; i < 12; i++) {
    const m = (startMonth + i) % 12;
    const year = startYear + Math.floor((startMonth + i) / 12);
    const growth = 1 + i * 0.022; // steady underlying climb
    const season = seasonal[m];
    const noise = 0.97 + rng() * 0.06;
    const activeUsers = Math.round(baseMAU * growth * season * noise);
    const watchHours = Math.round(activeUsers * (2.6 + rng() * 0.5));
    // Track the de-seasonalized level so YoY reflects real growth, not the
    // calendar gap between the trough (Jul) and the endpoint (Jun).
    const deseason = activeUsers / season;
    if (i === 0) deseasonFirst = deseason;
    if (i === 11) deseasonLast = deseason;
    trend.push({
      month: monthNames[m],
      fullMonth: `${monthNames[m]} ${year}`,
      activeUsers,
      watchHours,
    });
  }
  const yoyGrowthPct = round(
    ((deseasonLast - deseasonFirst) / deseasonFirst) * 100
  );

  // Subject collections — surface the weakest for the upsell callout.
  const SUBJECTS = [
    { subject: "Immunology & Infection", licensed: 64, usage: 71 },
    { subject: "Genetics", licensed: 58, usage: 66 },
    { subject: "Neuroscience", licensed: 72, usage: 58 },
    { subject: "Medicine", licensed: 90, usage: 63 },
    { subject: "Bioengineering", licensed: 44, usage: 29 },
    { subject: "Environmental Sciences", licensed: 38, usage: 24 },
    { subject: "Developmental Biology", licensed: 41, usage: 33 },
    { subject: "Behavioral Science", licensed: 35, usage: 41 },
  ];
  const subjects: SubjectUsage[] = SUBJECTS.map((s) => ({
    subject: s.subject,
    usagePct: s.usage,
    licensedTitles: s.licensed,
  })).sort((a, b) => a.usagePct - b.usagePct);

  const topDept = departments[0];
  const renewalHighlights = [
    `${totalActiveUsers.toLocaleString()} active users across ${departments.length} departments this year`,
    `${totalWatchHours.toLocaleString()} watch hours delivered — a ${yoyGrowthPct}% year-over-year increase`,
    `${licensedUsedPct}% of licensed protocol titles were used at least once`,
    `${topDept.department} led adoption with ${topDept.watchHours.toLocaleString()} watch hours`,
  ];

  return {
    totalActiveUsers,
    totalWatchHours,
    licensedUsedPct,
    yoyGrowthPct,
    trend,
    departments,
    subjects,
    renewalHighlights,
  };
}

export const LIBRARIAN_DATA: LibrarianData = buildLibrarianData();
