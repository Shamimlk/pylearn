import { useState } from "react";
import { Link } from "wouter";
import { OCR_EXAM_QUESTIONS, OCR_EXAM_PAPERS, CURRICULUM } from "../../../shared/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  BookOpen,
  Code2,
  MessageSquare,
  CheckCircle2,
  Clock,
  Award,
  Search,
  Filter,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DIFFICULTY_COLORS = {
  easy: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", badge: "bg-emerald-100" },
  medium: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", badge: "bg-amber-100" },
  hard: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", badge: "bg-red-100" },
};

const QUESTION_TYPE_ICONS = {
  short_answer: <MessageSquare className="w-4 h-4" />,
  code_trace: <Code2 className="w-4 h-4" />,
  code_write: <Code2 className="w-4 h-4" />,
  multiple_choice: <CheckCircle2 className="w-4 h-4" />,
};

export default function ExamPractice() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<"all" | "easy" | "medium" | "hard">("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");

  // Filter questions
  const filteredQuestions = OCR_EXAM_QUESTIONS.filter(q => {
    const matchesSearch = q.question.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = selectedDifficulty === "all" || q.difficulty === selectedDifficulty;
    const matchesTopic = selectedTopic === "all" || q.topicId === selectedTopic;
    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  const totalMarks = filteredQuestions.reduce((sum, q) => sum + q.marks, 0);
  const estimatedTime = Math.ceil(filteredQuestions.length * 3); // ~3 min per question

  return (
    <div className="page-enter min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="container py-8">
          <div className="flex items-center gap-3 mb-2">
            <Award className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-foreground">OCR Exam Practice</h1>
          </div>
          <p className="text-muted-foreground">Master exam-style questions with live feedback and mark schemes. Practice all topics with real OCR-aligned questions.</p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-border p-5 sticky top-4 space-y-5">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Filter className="w-4 h-4" /> Filters
              </h3>

              {/* Search */}
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Search Questions</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-8 text-sm"
                  />
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Difficulty</label>
                <div className="space-y-2">
                  {["all", "easy", "medium", "hard"].map(d => (
                    <button
                      key={d}
                      onClick={() => setSelectedDifficulty(d as any)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        selectedDifficulty === d
                          ? "bg-indigo-100 text-indigo-700 border border-indigo-300"
                          : "bg-secondary text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {d === "all" ? "All Levels" : d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Topic</label>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  <button
                    onClick={() => setSelectedTopic("all")}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      selectedTopic === "all"
                        ? "bg-indigo-100 text-indigo-700 border border-indigo-300"
                        : "bg-secondary text-muted-foreground hover:bg-muted"
                    )}
                  >
                    All Topics
                  </button>
                  {CURRICULUM.map(topic => (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedTopic(topic.id)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                        selectedTopic === topic.id
                          ? "bg-indigo-100 text-indigo-700 border border-indigo-300"
                          : "bg-secondary text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {topic.icon} {topic.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear filters */}
              {(searchQuery || selectedDifficulty !== "all" || selectedTopic !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedDifficulty("all");
                    setSelectedTopic("all");
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-border p-4 text-center">
                <div className="text-2xl font-bold text-indigo-600">{filteredQuestions.length}</div>
                <div className="text-xs text-muted-foreground mt-1">Questions</div>
              </div>
              <div className="bg-white rounded-xl border border-border p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">{totalMarks}</div>
                <div className="text-xs text-muted-foreground mt-1">Total Marks</div>
              </div>
              <div className="bg-white rounded-xl border border-border p-4 text-center">
                <div className="text-2xl font-bold text-emerald-600">{estimatedTime}m</div>
                <div className="text-xs text-muted-foreground mt-1">Est. Time</div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="questions" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="questions">Practice Questions</TabsTrigger>
                <TabsTrigger value="papers">Exam Papers</TabsTrigger>
              </TabsList>

              {/* Practice Questions Tab */}
              <TabsContent value="questions" className="space-y-4 mt-6">
                {filteredQuestions.length === 0 ? (
                  <div className="bg-white rounded-xl border border-border p-12 text-center">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-1">No questions found</h3>
                    <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                  </div>
                ) : (
                  filteredQuestions.map(question => {
                    const topic = CURRICULUM.find(t => t.id === question.topicId);
                    const colors = DIFFICULTY_COLORS[question.difficulty];
                    return (
                      <Link key={question.id} href={`/exam-question/${question.id}`}>
                        <div className={cn(
                          "bg-white rounded-xl border-2 p-5 hover:shadow-md transition-all cursor-pointer",
                          colors.border
                        )}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                {QUESTION_TYPE_ICONS[question.type]}
                                <Badge className={cn("text-xs", colors.badge)}>
                                  {question.difficulty.toUpperCase()}
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  {question.marks} marks
                                </Badge>
                              </div>
                              <h3 className="font-semibold text-foreground mb-1 line-clamp-2">{question.question}</h3>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{topic?.icon} {topic?.title}</span>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" className="flex-shrink-0">
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </Link>
                    );
                  })
                )}
              </TabsContent>

              {/* Exam Papers Tab */}
              <TabsContent value="papers" className="space-y-4 mt-6">
                {OCR_EXAM_PAPERS.map(paper => {
                  const colors = DIFFICULTY_COLORS[paper.difficulty];
                  return (
                    <Link key={paper.id} href={`/exam-paper/${paper.id}`}>
                      <div className={cn(
                        "bg-white rounded-xl border-2 p-6 hover:shadow-md transition-all cursor-pointer",
                        colors.border
                      )}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Award className="w-5 h-5 text-indigo-600" />
                              <h3 className="text-lg font-bold text-foreground">{paper.title}</h3>
                              <Badge className={cn("text-xs", colors.badge)}>
                                {paper.difficulty.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                              {paper.questions.length} questions • {paper.totalMarks} marks • {paper.estimatedTime} minutes
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {paper.questions.slice(0, 3).map(q => (
                                <Badge key={q.id} variant="secondary" className="text-xs">
                                  {CURRICULUM.find(t => t.id === q.topicId)?.icon}
                                </Badge>
                              ))}
                              {paper.questions.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{paper.questions.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button className="flex-shrink-0 gap-2">
                            <Clock className="w-4 h-4" />
                            Start
                          </Button>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </TabsContent>
            </Tabs>

            {/* Sign in prompt */}
            {!isAuthenticated && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6 text-center">
                <h3 className="font-semibold text-indigo-900 mb-2">Sign in to track your progress</h3>
                <p className="text-sm text-indigo-700 mb-4">
                  Create an account to save your exam attempts, see your scores, and earn badges.
                </p>
                <Button onClick={() => { window.location.href = getLoginUrl(); }}>
                  Sign In Now
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
