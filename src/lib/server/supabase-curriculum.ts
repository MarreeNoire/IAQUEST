type PublishedPath = {
  id: string;
  title: string;
  description: string;
  level_name: string;
  sort_order: number;
};

type PublishedMission = {
  id: string;
  path_id: string;
  title: string;
  description: string;
  summary: string;
  sort_order: number;
  estimate_minutes: number;
  lesson_content: string | null;
  example_text: string | null;
  exercise_text: string | null;
  correction_text: string | null;
};

export type SupabaseCourse = PublishedPath & {
  duration: string;
  lessons: Array<PublishedMission & {
    objective: string;
    lesson: string;
    example: string;
    exercise: string;
    correction: string;
  }>;
};

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY doivent être configurés.");
  }
  return { url, key };
}

async function readTable<T>(table: string, query: Record<string, string>): Promise<T[]> {
  const { url, key } = getSupabaseConfig();
  const params = new URLSearchParams(query);
  const response = await fetch(`${url}/rest/v1/${table}?${params}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    console.error(`Supabase ${table} read failed:`, response.status, await response.text());
    throw new Error(`Impossible de lire ${table} depuis Supabase.`);
  }
  return response.json() as Promise<T[]>;
}

/**
 * Reads the published curriculum from Supabase. This is the editorial source of
 * truth, used only by the sync script, never by a request handler.
 */
export async function getPublishedCurriculum(): Promise<SupabaseCourse[]> {
  const [paths, missions] = await Promise.all([
    readTable<PublishedPath>("learning_paths", {
      select: "id,title,description,level_name,sort_order",
      is_published: "eq.true",
      order: "sort_order.asc",
    }),
    readTable<PublishedMission>("missions", {
      select: "id,path_id,title,description,summary,sort_order,estimate_minutes,lesson_content,example_text,exercise_text,correction_text",
      is_published: "eq.true",
      order: "sort_order.asc",
    }),
  ]);

  return paths.map((path) => toCourse(path, missions.filter((mission) => mission.path_id === path.id)))
    .filter((course) => course.lessons.length > 0);
}

function toCourse(path: PublishedPath, missions: PublishedMission[]): SupabaseCourse {
  const lessons = missions.map((mission) => {
    const content = {
      objective: mission.description,
      lesson: mission.lesson_content,
      example: mission.example_text,
      exercise: mission.exercise_text,
      correction: mission.correction_text,
    };
    if (Object.values(content).some((value) => !value?.trim())) {
      throw new Error(`La leçon ${mission.id} n’a pas tout son contenu dans Supabase.`);
    }
    return {
      ...mission,
      objective: content.objective,
      lesson: content.lesson!,
      example: content.example!,
      exercise: content.exercise!,
      correction: content.correction!,
    };
  });
  const minutes = lessons.reduce((total, lesson) => total + lesson.estimate_minutes, 0);
  const duration = minutes >= 60
    ? `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`
    : `${minutes} min`;
  return { ...path, duration, lessons };
}
