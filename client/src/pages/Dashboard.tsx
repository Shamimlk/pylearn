import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Trophy,
  Target,
  Flame,
  Star,
  GraduationCap,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { CURRICULUM, BADGES, LEVEL_INFO } from "../../../shared/curriculum";
import { cn } from "@/lib/utils";

const LEVEL_ORDER = ["foundation", "intermediate", "advanced"] as const;

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();

  const { data: progressData } = trpc.progress.getMyProgress.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: badgeData } = trpc.badges.getMyBadges.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: quizAttempts } = trpc.quiz.getMyAttempts.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="container py-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-20 text-center max-w-lg mx-auto">
        <div className="text-6xl mb-6">🔒</div>
        <h1 className="text-3xl font-bold mb-4">Sign In to Access Your Dashboard</h1>
        <p className="text-muted-foreground mb-8 text-lg">
          Track your progress, earn badges, and continue your Python learning journey.
        </p>
        <Button
          size="lg"
          className="gap-2 px-8"
          onClick={() => { window.location.href = getLoginUrl(); }}
        >
          Sign In to Continue <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  // ─── Compute stats ────────────────────────────────────────────────────────
  const totalLessons = CURRICULUM.reduce((sum, t) => sum + t.lessons.length, 0);
  const completedLessons = progressData?.filter(p => p.completed).length ?? 0;
  const overallPct = Math.round((completedLessons / totalLessons) * 100);
  const earnedBadges = badgeData?.map(b => b.badgeId) ?? [];
  const passedQuizzes = quizAttempts?.filter(a => a.passed).length ?? 0;

  function getLevelProgress(level: string) {
    const topics = CURRICULUM.filter(t => t.level === level);
    const total = topics.reduce((sum, t) => sum + t.lessons.length, 0);
    const completed = progressData?.filter(p =>
      topics.some(t => t.lessons.some(l => l.id === p.lessonId)) && p.completed
    ).length ?? 0;
    return { completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }

  // Find the next lesson to continue
  const allLessons = CURRICULUM.flatMap(t => t.lessons.map(l => ({ ...l, topicId: t.id, topicTitle: t.title, topicIcon: t.icon })));
  const lastCompleted = progressData?.filter(p => p.completed).sort((a, b) =>
    new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime()
  )[0];
  const lastCompletedIdx = lastCompleted ? allLessons.findIndex(l => l.id === lastCompleted.lessonId) : -1;
  const nextLesson = allLessons[lastCompletedIdx + 1] ?? allLessons[0];

  const LEVEL_COLORS = {
    foundation: { gradient: "from-emerald-500 to-teal-600", bg: "bg-emerald-50", text: "text-emerald-700", bar: "bg-emerald-500" },
    intermediate: { gradient: "from-blue-500 to-indigo-600", bg: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500" },
    advanced: { gradient: "from-purple-500 to-violet-600", bg: "bg-purple-50", text: "text-purple-700", bar: "bg-purple-500" },
  };

  return (
    <div className="page-enter bg-gray-50 min-h-screen">
      {/* Hero header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white py-10">
        <div className="container">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-bold border border-white/20">
              {user?.name?.charAt(0)?.toUpperCase() ?? "S"}
            </div>
            <div>
              <div className="text-white/60 text-sm">Welcome back,</div>
              <h1 className="text-2xl font-bold">{user?.name ?? "Student"}</h1>
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Lessons Done", value: completedLessons, icon: BookOpen, color: "text-emerald-400" },
              { label: "Overall Progress", value: `${overallPct}%`, icon: Target, color: "text-blue-400" },
              { label: "Badges Earned", value: earnedBadges.length, icon: Trophy, color: "text-yellow-400" },
              { label: "Quizzes Passed", value: passedQuizzes, icon: Star, color: "text-purple-400" },
            ].map(stat => (
              <div key={stat.label} className="bg-white/10 rounded-xl p-4 border border-white/10 backdrop-blur-sm">
                <stat.icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-white/60 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-8 space-y-8">
        {/* Continue learning */}
        {nextLesson && (
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl">
                  {nextLesson.topicIcon}
                </div>
                <div>
                  <div className="text-white/70 text-sm flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-300" /> Continue Learning
                  </div>
                  <div className="font-bold text-lg">{nextLesson.title}</div>
                  <div className="text-white/70 text-sm">{nextLesson.topicTitle}</div>
                </div>
              </div>
              <Link href={`/lesson/${nextLesson.topicId}/${nextLesson.id}`}>
                <Button className="bg-white text-indigo-700 hover:bg-white/90 font-semibold gap-2 flex-shrink-0">
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Level progress */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" /> Learning Progress
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {LEVEL_ORDER.map(level => {
              const prog = getLevelProgress(level);
              const info = LEVEL_INFO[level];
              const colors = LEVEL_COLORS[level];
              const isUnlocked = level === "foundation" || getLevelProgress("foundation").pct > 0;

              return (
                <div key={level} className="bg-white rounded-2xl border border-border p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors.bg} ${colors.text}`}>
                      {info.title}
                    </div>
                    {prog.pct === 100 ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : !isUnlocked ? (
                      <Lock className="w-4 h-4 text-muted-foreground" />
                    ) : null}
                  </div>

                  <div className="text-3xl font-bold text-foreground mb-1">{prog.pct}%</div>
                  <div className="text-sm text-muted-foreground mb-3">
                    {prog.completed} of {prog.total} lessons complete
                  </div>

                  <Progress value={prog.pct} className="h-2 mb-4" />

                  <Link href={`/courses/${level}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className={cn("w-full gap-2", prog.pct === 100 && "border-emerald-200 text-emerald-700 hover:bg-emerald-50")}
                    >
                      {prog.pct === 100 ? "Review" : prog.pct > 0 ? "Continue" : "Start"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="bg-white rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Overall Curriculum Progress</h3>
            <span className="text-2xl font-bold text-primary">{overallPct}%</span>
          </div>
          <Progress value={overallPct} className="h-3 mb-2" />
          <p className="text-sm text-muted-foreground">
            {completedLessons} of {totalLessons} lessons completed across all levels
          </p>
        </div>

        {/* Badges */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" /> Achievements
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {BADGES.map(badge => {
              const earned = earnedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={cn(
                    "rounded-2xl p-4 text-center border-2 transition-all",
                    earned
                      ? "bg-white border-yellow-200 shadow-sm hover:shadow-md"
                      : "bg-gray-50 border-border opacity-50 grayscale"
                  )}
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <div className={cn("font-semibold text-xs leading-tight", earned ? "text-foreground" : "text-muted-foreground")}>
                    {badge.title}
                  </div>
                  {earned && (
                    <div className="mt-1">
                      <Badge className="text-[10px] bg-yellow-100 text-yellow-700 border-yellow-200 px-1.5 py-0">
                        Earned
                      </Badge>
                    </div>
                  )}
                  {!earned && (
                    <div className="text-[10px] text-muted-foreground mt-1 leading-tight">{badge.description}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiz results */}
        {quizAttempts && quizAttempts.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-blue-500" /> Recent Quiz Results
            </h2>
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">Quiz</th>
                    <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">Score</th>
                    <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">Result</th>
                    <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {quizAttempts.slice(0, 5).map(attempt => (
                    <tr key={attempt.id} className="border-t border-border">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{attempt.quizId.replace("quiz-", "").replace("-", " ").replace(/\b\w/g, c => c.toUpperCase())}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{attempt.score}/{attempt.totalQuestions}</td>
                      <td className="px-4 py-3">
                        <Badge className={attempt.passed ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-red-100 text-red-700 border-red-200"}>
                          {attempt.passed ? "Pass" : "Fail"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(attempt.attemptedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
