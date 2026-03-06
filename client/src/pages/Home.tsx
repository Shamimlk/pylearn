import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Trophy,
  Zap,
  CheckCircle2,
  GraduationCap,
  Users,
  Star,
} from "lucide-react";

const LEVELS = [
  {
    id: "foundation",
    emoji: "🌱",
    title: "Foundation Level",
    subtitle: "Beginner — GCSE Introduction",
    description: "Start your Python journey. Learn the core building blocks every GCSE student needs.",
    topics: 5,
    color: "from-emerald-500 to-teal-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textColor: "text-emerald-700",
    badgeColor: "bg-emerald-100 text-emerald-700",
    topicsList: ["Introduction to Programming", "Variables & Data Types", "Input & Output", "Selection (If Statements)", "Iteration (Loops)"],
  },
  {
    id: "intermediate",
    emoji: "⭐",
    title: "Intermediate Level",
    subtitle: "GCSE Core Topics",
    description: "Build on your foundation. Master the key programming concepts assessed in GCSE Computer Science.",
    topics: 5,
    color: "from-blue-500 to-indigo-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    badgeColor: "bg-blue-100 text-blue-700",
    topicsList: ["Lists", "Functions", "String Handling", "Algorithms & Logic", "Debugging Programs"],
  },
  {
    id: "advanced",
    emoji: "🏆",
    title: "Advanced Level",
    subtitle: "Cambridge IGCSE & Higher GCSE",
    description: "Challenge yourself with advanced concepts. Prepare for Cambridge IGCSE and higher-tier GCSE.",
    topics: 5,
    color: "from-purple-500 to-violet-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    badgeColor: "bg-purple-100 text-purple-700",
    topicsList: ["File Handling", "Dictionaries", "Error Handling", "Object-Oriented Programming", "Mini Projects"],
  },
];

const FEATURES = [
  {
    icon: Code2,
    title: "In-Browser Python IDE",
    description: "Write and run real Python code directly in your browser — no installation needed.",
    color: "text-indigo-600 bg-indigo-50",
  },
  {
    icon: BookOpen,
    title: "GCSE-Aligned Curriculum",
    description: "15 structured topics following GCSE Computer Science and Cambridge IGCSE syllabi.",
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    icon: Zap,
    title: "Instant Feedback",
    description: "Get immediate results when you run your code with clear error explanations.",
    color: "text-amber-600 bg-amber-50",
  },
  {
    icon: Trophy,
    title: "Badges & Achievements",
    description: "Earn badges as you complete topics and quizzes to track your accomplishments.",
    color: "text-purple-600 bg-purple-50",
  },
  {
    icon: CheckCircle2,
    title: "Interactive Exercises",
    description: "Practice with real coding challenges, hints, and step-by-step solutions.",
    color: "text-blue-600 bg-blue-50",
  },
  {
    icon: GraduationCap,
    title: "GCSE-Style Quizzes",
    description: "Test your knowledge with multiple choice and code output prediction questions.",
    color: "text-rose-600 bg-rose-50",
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="page-enter">
      {/* ─── Hero Section ──────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="container relative py-20 md:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-medium text-white/90 mb-6 backdrop-blur-sm">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              GCSE &amp; Cambridge IGCSE Computer Science
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Learn Python the{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                GCSE Way
              </span>
            </h1>

            <p className="text-lg md:text-xl text-white/75 mb-8 leading-relaxed max-w-2xl mx-auto">
              A structured Python learning platform for students aged 11–16. Follow the same curriculum
              used in GCSE and Cambridge IGCSE Computer Science — with a real coding environment built in.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link href="/courses">
                    <Button size="lg" className="bg-white text-indigo-900 hover:bg-white/90 font-semibold gap-2 px-8">
                      Continue Learning <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link href="/dashboard">
                    <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2 px-8 bg-transparent">
                      My Dashboard
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Button
                    size="lg"
                    className="bg-white text-indigo-900 hover:bg-white/90 font-semibold gap-2 px-8"
                    onClick={() => { window.location.href = getLoginUrl(); }}
                  >
                    Start Learning Free <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Link href="/courses">
                    <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2 px-8 bg-transparent">
                      Browse Courses
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-6 max-w-md mx-auto">
              {[
                { value: "15", label: "Topics" },
                { value: "3", label: "Levels" },
                { value: "100%", label: "Free" },
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L1440 60L1440 20C1200 60 960 0 720 20C480 40 240 0 0 20L0 60Z" fill="rgb(249 250 251)" />
          </svg>
        </div>
      </section>

      {/* ─── Course Levels ─────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-3">Curriculum</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Three Learning Levels
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Progress through Foundation, Intermediate, and Advanced levels — each aligned with
              the GCSE and Cambridge IGCSE Computer Science specification.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {LEVELS.map((level, idx) => (
              <div
                key={level.id}
                className={`relative rounded-2xl border-2 ${level.borderColor} ${level.bgColor} p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group`}
              >
                {idx === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-4xl mb-4">{level.emoji}</div>

                <div className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${level.badgeColor}`}>
                  {level.subtitle}
                </div>

                <h3 className="text-xl font-bold text-foreground mb-2">{level.title}</h3>
                <p className="text-muted-foreground text-sm mb-5 leading-relaxed">{level.description}</p>

                <ul className="space-y-2 mb-6">
                  {level.topicsList.map(topic => (
                    <li key={topic} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${level.textColor}`} />
                      {topic}
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">{level.topics} topics</span>
                  <span className={`text-sm font-medium ${level.textColor}`}>
                    {idx === 0 ? "Beginner" : idx === 1 ? "Intermediate" : "Advanced"}
                  </span>
                </div>

                <Link href={`/courses/${level.id}`}>
                  <Button
                    className={`w-full bg-gradient-to-r ${level.color} text-white border-0 hover:opacity-90 font-semibold gap-2`}
                  >
                    Start Learning <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ──────────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-3">Features</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              PyLearn combines structured lessons, hands-on coding, and intelligent feedback
              to make learning Python effective and enjoyable.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(feature => (
              <div key={feature.title} className="p-6 rounded-2xl border border-border hover:shadow-md transition-shadow bg-white">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${feature.color}`}>
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
        <div className="container text-center">
          <div className="max-w-2xl mx-auto">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-80" />
            <h2 className="text-3xl font-bold mb-4">Ready to Start Your Python Journey?</h2>
            <p className="text-white/80 text-lg mb-8">
              Join thousands of students learning Python through our GCSE-aligned curriculum.
              Sign in with your school account and start coding today.
            </p>
            {isAuthenticated ? (
              <Link href="/courses">
                <Button size="lg" className="bg-white text-indigo-700 hover:bg-white/90 font-semibold px-10 gap-2">
                  Go to Courses <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Button
                size="lg"
                className="bg-white text-indigo-700 hover:bg-white/90 font-semibold px-10 gap-2"
                onClick={() => { window.location.href = getLoginUrl(); }}
              >
                Sign In to Start <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
