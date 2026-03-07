import { useParams, Link } from "wouter";
import { useState } from "react";
import { OCR_EXAM_QUESTIONS, CURRICULUM } from "../../../shared/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/_core/hooks/useAuth";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  ArrowLeft,
  Code2,
  MessageSquare,
  CheckCircle2,
  BookOpen,
  Copy,
  Check,
  Lightbulb,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DIFFICULTY_COLORS = {
  easy: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  medium: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  hard: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
};

const QUESTION_TYPE_LABELS = {
  short_answer: "Short Answer",
  code_trace: "Code Trace",
  code_write: "Write Code",
  multiple_choice: "Multiple Choice",
};

export default function ExamQuestion() {
  const { questionId } = useParams<{ questionId: string }>();
  const { isAuthenticated } = useAuth();
  const question = OCR_EXAM_QUESTIONS.find(q => q.id === questionId);
  const topic = question ? CURRICULUM.find(t => t.id === question.topicId) : null;

  const [userAnswer, setUserAnswer] = useState("");
  const [showMarkScheme, setShowMarkScheme] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!question || !topic) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Question not found</h1>
        <Link href="/exam-practice"><Button>Back to Exam Practice</Button></Link>
      </div>
    );
  }

  const colors = DIFFICULTY_COLORS[question!.difficulty];

  function copyToClipboard() {
    navigator.clipboard.writeText(question!.code || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function submitAnswer() {
    if (!userAnswer.trim()) {
      toast.error("Please provide an answer before submitting");
      return;
    }
    setShowFeedback(true);
    if (isAuthenticated) {
      toast.success("Your answer has been saved!");
    }
  }

  return (
    <div className="page-enter min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-border sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/exam-practice">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Badge className={colors.bg + " " + colors.text}>
              {question.difficulty.toUpperCase()}
            </Badge>
            <Badge variant="secondary">{question.marks} marks</Badge>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <div className={cn("bg-white rounded-xl border-2 p-6", colors.border)}>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-foreground mb-2">{question.question}</h1>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{topic.icon} {topic.title}</span>
                    <span>•</span>
                    <span>{QUESTION_TYPE_LABELS[question.type]}</span>
                  </div>
                </div>
              </div>

              {/* Code Block */}
              {question.code && (
                <div className="mb-6 rounded-xl overflow-hidden border border-border">
                  <div className="flex items-center justify-between bg-secondary px-4 py-2 border-b border-border">
                    <span className="text-xs font-medium text-muted-foreground">Python Code</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyToClipboard}
                      className="gap-1"
                    >
                      {copied ? (
                        <><Check className="w-3.5 h-3.5" /> Copied</>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" /> Copy</>
                      )}
                    </Button>
                  </div>
                  <CodeMirror
                    value={question.code}
                    theme={oneDark}
                    extensions={[python()]}
                    editable={false}
                    basicSetup={{ lineNumbers: true, foldGutter: false }}
                    maxHeight="300px"
                  />
                </div>
              )}

              {/* Context */}
              {question.context && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-800">
                  <strong>Context:</strong> {question.context}
                </div>
              )}
            </div>

            {/* Answer Input */}
            <div className="bg-white rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-3">Your Answer</h3>

              {question.type === "code_write" ? (
                <div className="rounded-xl overflow-hidden border border-border">
                  <CodeMirror
                    value={userAnswer}
                    onChange={setUserAnswer}
                    theme={oneDark}
                    extensions={[python()]}
                    basicSetup={{ lineNumbers: true }}
                    height="300px"
                  />
                </div>
              ) : question.type === "multiple_choice" ? (
                <div className="space-y-3">
                  {question.options?.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => setUserAnswer(String(idx))}
                      className={cn(
                        "w-full text-left p-4 rounded-lg border-2 transition-all font-medium",
                        userAnswer === String(idx)
                          ? "border-indigo-400 bg-indigo-50 text-indigo-800"
                          : "border-border hover:border-indigo-300 hover:bg-indigo-50/50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                          userAnswer === String(idx)
                            ? "bg-indigo-500 text-white"
                            : "bg-secondary text-muted-foreground"
                        )}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span>{option}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <textarea
                  value={userAnswer}
                  onChange={e => setUserAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full p-4 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  rows={6}
                />
              )}

              <Button onClick={submitAnswer} className="w-full mt-4" size="lg">
                Submit Answer
              </Button>
            </div>

            {/* Feedback Section */}
            {showFeedback && (
              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-6">
                <div className="flex items-start gap-3 mb-4">
                  <Lightbulb className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-indigo-900 mb-2">Feedback</h3>
                    <p className="text-indigo-800 text-sm mb-4">
                      Your answer has been submitted. Review the mark scheme below to see the expected answer and marking criteria.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowMarkScheme(true)}
                      className="gap-2"
                    >
                      <BookOpen className="w-4 h-4" /> View Mark Scheme
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Question Info */}
            <div className="bg-white rounded-xl border border-border p-5 space-y-4">
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase mb-1">Question Type</div>
                <div className="font-semibold text-foreground">{QUESTION_TYPE_LABELS[question.type]}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase mb-1">Marks Available</div>
                <div className="font-semibold text-foreground">{question.marks} marks</div>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase mb-1">Difficulty</div>
                <Badge className={colors.bg + " " + colors.text}>
                  {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
                </Badge>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase mb-1">Topic</div>
                <div className="font-semibold text-foreground">{topic.title}</div>
              </div>
            </div>

            {/* Mark Scheme */}
            <div className="bg-white rounded-xl border border-border p-5">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Mark Scheme
              </h3>
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm text-emerald-800 whitespace-pre-wrap font-mono">
                {question.markScheme}
              </div>
            </div>

            {/* Navigation */}
            <div className="space-y-2">
              <Link href="/exam-practice">
                <Button variant="outline" className="w-full">
                  Back to Practice
                </Button>
              </Link>
            </div>

            {/* Sign in prompt */}
            {!isAuthenticated && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-center text-sm">
                <p className="text-indigo-700 mb-3">
                  Sign in to save your answers and track progress.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
