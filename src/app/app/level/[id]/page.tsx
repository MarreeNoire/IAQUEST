import { CourseLesson } from "@/components/CourseLesson";

export default async function LevelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CourseLesson levelId={id}/>;
}
