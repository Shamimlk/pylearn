import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Circle, BookOpen } from "lucide-react";
import { CURRICULUM } from "../../../shared/curriculum";
import { cn } from "@/lib/utils";

const LEVELS = [
  { id: "foundation", label: "Foundation", emoji: "🌱", color: "emerald" },
  { id: "intermediate", label: "Intermediate", emoji: "⭐", color: "blue" },
  { id: "advanced", label: "Advanced", emoji: "🏆", color: "purple" },
] as const;

const LEVEL_STYLES = {
  foundation: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", progress: "[&>div]:bg-emerald-500" },
  intermediate: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", progress: "[&>div]:bg-blue-500" },
  advanced: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", progress: "[&>div]:bg-purple-500" },
};

export default function Progress() {
  const { isAuthenticated, loading } = useAuth();

  const { data: progressData } = trpc.progress.getMyProgress.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return <div className="container py-16 text-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" /></div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-20 text-center max-w-lg mx-auto">
        <div className="text-6xl mb-6">📊</div>
        <h1 className="text-3xl font-bold mb-4">Track Your Progress</h1>
        <p className="text-muted-foreground mb-8">Sign in to see your detailed learning progress across all topics.</p>
        <Button size="lg" onClick={() => { window.location.href = getLoginUrl(); }}>Sign In</Button>
      </div>
    );
  }

  const totalLessons = CURRICULUM.reduce((sum, t) => sum + t.lessons.length, 0);
  const completedCount = progressData?.filter(p => p.completed).length ?? 0;
  const overallPct = Math.round((completedCount / totalLessons) * 100);

  return (
    <div className="page-enter bg-gray-50 min-h-screen">
      <div className="bg-white border-b border-border">
        <div className="container py-8">
          <h1 className="text-3xl font-bold text-foreground mb-1">My Progress</h1>
          <p className="text-muted-foreground">Track your journey through the GCSE Python curriculum.</p>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 max-w-md">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground font-medium">Overall Progress</span>
                <span className="font-bold text-foreground">{overallPct}%</span>
              </div>
              <ProgressBar value={overallPct} className="h-3" />
              <div className="text-xs text-muted-foreground mt-1">{completedCount} of {totalLessons} lessons completed</div>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
              <BookOpen className="w-4 h-4" />
              {totalLessons - completedCount} lessons remaining
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8 space-y-8">
        {LEVELS.map(level => {
          const topics = CURRICULUM.filter(t => t.level === level.id);
          const styles = LEVEL_STYLES[level.id];
          const levelTotal = topics.reduce((sum, t) => sum + t.lessons.length, 0);
          const levelCompleted = progressData?.filter(p =>
            topics.some(t => t.lessons.some(l => l.id === p.lessonId)) && p.completed
          ).length ?? 0;
          const levelPct = Math.round((levelCompleted / levelTotal) * 100);

          return (
            <div key={level.id}>
              {/* Level header */}
              <div className={`rounded-2xl border-2 ${styles.border} ${styles.bg} p-5 mb-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{level.emoji}</span>
                    <div>
                      <h2 className={`text-lg font-bold ${styles.text}`}>{level.label} Level</h2>
                      <div className="text-sm text-muted-foreground">{levelCompleted}/{levelTotal} lessons</div>
                    </div>
                  </div>
                  <div className={`text-2xl font-bold ${styles.text}`}>{levelPct}%</div>
                </div>
                <ProgressBar value={levelPct} className={`h-2 mt-3 ${styles.progress}`} />
              </div>

              {/* Topics */}
              <div className="space-y-3">
                {topics.map(topic => {
                  const topicCompleted = progressData?.filter(p => p.topicId === topic.id && p.completed).length ?? 0;
                  const topicTotal = topic.lessons.length;
                  const topicPct = Math.round((topicCompleted / topicTotal) * 100);
                  const isTopicDone = topicPct === 100;

                  return (
                    <div key={topic.id} className="bg-white rounded-xl border border-border p-4 hover:shadow-sm transition-shadow">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0",
                          isTopicDone ? "bg-emerald-50" : "bg-secondary"
                        )}>
                          {isTopicDone ? "✅" : topic.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className="font-semibold text-foreground text-sm">{topic.title}</h3>
                            <span className="text-xs text-muted-foreground flex-shrink-0">{topicCompleted}/{topicTotal}</span>
                          </div>
                          <ProgressBar value={topicPct} className="h-1.5 mb-2" />

                          {/* Lessons */}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {topic.lessons.map(lesson => {
                              const done = progressData?.some(p => p.lessonId === lesson.id && p.completed);
                              return (
                                <Link key={lesson.id} href={`/lesson/${topic.id}/${lesson.id}`}>
                                  <span className={cn(
                                    "inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer",
                                    done
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                      : "bg-secondary text-muted-foreground border-border hover:bg-muted"
                                  )}>
                                    {done ? <CheckCircle2 className="w-3 h-3" /> : <Circle className="w-3 h-3" />}
                                    {lesson.title}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>

                        <Link href={`/lesson/${topic.id}/${topic.lessons[0].id}`}>
                          <Button variant="ghost" size="sm" className="flex-shrink-0 gap-1">
                            {isTopicDone ? "Review" : topicCompleted > 0 ? "Continue" : "Start"}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
