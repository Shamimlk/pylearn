import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link, useParams } from "wouter";
import { ArrowRight, Lock, CheckCircle2, BookOpen, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { CURRICULUM, LEVEL_INFO } from "../../../shared/curriculum";
import type { Level } from "../../../shared/curriculum";

const LEVEL_TABS: { id: Level; label: string; emoji: string }[] = [
  { id: "foundation", label: "Foundation", emoji: "🌱" },
  { id: "intermediate", label: "Intermediate", emoji: "⭐" },
  { id: "advanced", label: "Advanced", emoji: "🏆" },
];

const LEVEL_STYLES: Record<Level, { gradient: string; badge: string; ring: string; icon: string }> = {
  foundation: {
    gradient: "from-emerald-500 to-teal-600",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    ring: "ring-emerald-200",
    icon: "text-emerald-600",
  },
  intermediate: {
    gradient: "from-blue-500 to-indigo-600",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    ring: "ring-blue-200",
    icon: "text-blue-600",
  },
  advanced: {
    gradient: "from-purple-500 to-violet-600",
    badge: "bg-purple-100 text-purple-700 border-purple-200",
    ring: "ring-purple-200",
    icon: "text-purple-600",
  },
};

export default function Courses() {
  const params = useParams<{ level?: string }>();
  const activeLevel: Level = (params.level as Level) ?? "foundation";
  const { isAuthenticated } = useAuth();

  const { data: progressData } = trpc.progress.getMyProgress.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const levelInfo = LEVEL_INFO[activeLevel];
  const topics = CURRICULUM.filter(t => t.level === activeLevel);
  const styles = LEVEL_STYLES[activeLevel];

  function getTopicProgress(topicId: string) {
    if (!progressData) return { completed: 0, total: 0, pct: 0 };
    const topic = CURRICULUM.find(t => t.id === topicId);
    if (!topic) return { completed: 0, total: 0, pct: 0 };
    const total = topic.lessons.length;
    const completed = progressData.filter(p => p.topicId === topicId && p.completed).length;
    return { completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }

  return (
    <div className="page-enter">
      {/* Header */}
      <div className={`bg-gradient-to-br ${styles.gradient} text-white py-12`}>
        <div className="container">
          <div className="max-w-2xl">
            <div className="text-4xl mb-3">{LEVEL_TABS.find(t => t.id === activeLevel)?.emoji}</div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{levelInfo.title}</h1>
            <p className="text-white/80 text-lg">{levelInfo.description}</p>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Level Tabs */}
        <div className="flex gap-2 mb-8 bg-secondary rounded-xl p-1.5 w-fit">
          {LEVEL_TABS.map(tab => (
            <Link key={tab.id} href={`/courses/${tab.id}`}>
              <button
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all",
                  activeLevel === tab.id
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span>{tab.emoji}</span>
                {tab.label}
              </button>
            </Link>
          ))}
        </div>

        {/* Topics grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((topic, idx) => {
            const prog = getTopicProgress(topic.id);
            const isCompleted = prog.pct === 100;
            const isStarted = prog.completed > 0;

            return (
              <div
                key={topic.id}
                className={cn(
                  "bg-white rounded-2xl border-2 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 group",
                  isCompleted ? "border-emerald-200" : "border-border"
                )}
              >
                {/* Topic header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center text-2xl",
                      isCompleted ? "bg-emerald-50" : "bg-secondary"
                    )}>
                      {isCompleted ? "✅" : topic.icon}
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">Topic {topic.order}</div>
                      <h3 className="font-bold text-foreground leading-tight">{topic.title}</h3>
                    </div>
                  </div>
                  {isCompleted && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  )}
                </div>

                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{topic.description}</p>

                {/* Progress */}
                {isAuthenticated && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                      <span>{prog.completed}/{prog.total} lessons</span>
                      <span>{prog.pct}%</span>
                    </div>
                    <Progress value={prog.pct} className="h-1.5" />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {topic.lessons.length} lesson{topic.lessons.length !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      ~20 min
                    </span>
                  </div>

                  <Link href={`/lesson/${topic.id}/${topic.lessons[0].id}`}>
                    <Button
                      size="sm"
                      variant={isCompleted ? "outline" : "default"}
                      className="gap-1.5 text-xs"
                    >
                      {isCompleted ? "Review" : isStarted ? "Continue" : "Start"}
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiz CTA */}
        <div className={cn(
          "mt-8 rounded-2xl p-6 bg-gradient-to-r text-white flex flex-col md:flex-row items-center justify-between gap-4",
          styles.gradient
        )}>
          <div>
            <h3 className="font-bold text-lg mb-1">Ready to test your knowledge?</h3>
            <p className="text-white/80 text-sm">
              Take the {levelInfo.title} quiz to earn your badge and see how much you've learned.
            </p>
          </div>
          <Link href={`/quiz/${levelInfo.quizId}`}>
            <Button className="bg-white/20 hover:bg-white/30 text-white border border-white/30 gap-2 flex-shrink-0">
              Take the Quiz <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
