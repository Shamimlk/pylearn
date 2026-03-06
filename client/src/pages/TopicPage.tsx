import { useParams, Link } from "wouter";
import { CURRICULUM } from "../../../shared/curriculum";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Progress } from "@/components/ui/progress";

export default function TopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const topic = CURRICULUM.find(t => t.id === topicId);
  const { isAuthenticated } = useAuth();

  const { data: progressData } = trpc.progress.getMyProgress.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!topic) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Topic not found</h1>
        <Link href="/courses"><Button>Back to Courses</Button></Link>
      </div>
    );
  }

  const completedLessons = progressData?.filter(p => p.topicId === topicId && p.completed) ?? [];
  const pct = Math.round((completedLessons.length / topic.lessons.length) * 100);

  return (
    <div className="page-enter container py-8 max-w-3xl">
      <Link href={`/courses/${topic.level}`}>
        <Button variant="ghost" size="sm" className="mb-6 gap-2 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" /> Back to {topic.level.charAt(0).toUpperCase() + topic.level.slice(1)} Level
        </Button>
      </Link>

      <div className="flex items-center gap-4 mb-6">
        <div className="text-5xl">{topic.icon}</div>
        <div>
          <div className="text-sm text-muted-foreground mb-1">Topic {topic.order}</div>
          <h1 className="text-3xl font-bold text-foreground">{topic.title}</h1>
          <p className="text-muted-foreground mt-1">{topic.description}</p>
        </div>
      </div>

      {isAuthenticated && (
        <div className="mb-6 p-4 bg-secondary rounded-xl">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">{completedLessons.length}/{topic.lessons.length} lessons completed</span>
            <span className="font-medium">{pct}%</span>
          </div>
          <Progress value={pct} className="h-2" />
        </div>
      )}

      <div className="space-y-3">
        {topic.lessons.map((lesson, idx) => {
          const isCompleted = completedLessons.some(p => p.lessonId === lesson.id);
          return (
            <Link key={lesson.id} href={`/lesson/${topicId}/${lesson.id}`}>
              <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-border hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer group">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${isCompleted ? "bg-emerald-100 text-emerald-700" : "bg-secondary text-muted-foreground"}`}>
                  {isCompleted ? "✓" : idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground group-hover:text-primary transition-colors">{lesson.title}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                    <BookOpen className="w-3.5 h-3.5" /> Lesson with coding exercise
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
