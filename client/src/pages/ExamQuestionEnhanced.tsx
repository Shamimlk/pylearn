import { useParams, Link } from "wouter";
import { useState, useEffect } from "react";
import { OCR_EXAM_QUESTIONS, CURRICULUM } from "../../../shared/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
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
  Eye,
  EyeOff,
  RotateCcw,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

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

export default function ExamQuestionEnhanced() {
  const { questionId } = useParams<{ questionId: string }>();
  const { user, isAuthenticated } = useAuth();
  const question = OCR_EXAM_QUESTIONS.find(q => q.id === questionId);
  const topic = question ? CURRICULUM.find(t => t.id === question.topicId) : null;

  const [userAnswer, setUserAnswer] = useState("");
  const [showMarkScheme, setShowMarkScheme] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [marksObtained, setMarksObtained] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>("");
  const [suggestions, setSuggestions] = useState<string>("");
  const [attempts, setAttempts] = useState<any[]>([]);

  // Fetch previous attempts if authenticated
  useEffect(() => {
    if (isAuthenticated && user && question) {
      // In a real app, fetch from tRPC
      // For now, we'll just initialize
    }
  }, [isAuthenticated, user, question]);

  if (!question || !topic) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Question not found</h1>
        <Link href="/exam-practice"><Button>Back to Exam Practice</Button></Link>
      </div>
    );
  }

  const colors = DIFFICULTY_COLORS[question.difficulty];
  const canRetake = attemptNumber < 3;

  function copyToClipboard() {
    navigator.clipboard.writeText(question!.code || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function submitAnswer() {
    if (!userAnswer.trim()) {
      toast.error("Please provide an answer before submitting");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please sign in to submit answers");
      return;
    }

    setIsGrading(true);

    try {
      // Call AI grading via tRPC
      const result = await trpc.exam.gradeAnswer.useMutation().mutateAsync({
        questionId: question!.id,
        studentAnswer: userAnswer,
        markScheme: question!.markScheme,
        totalMarks: question!.marks,
        questionType: question!.type,
      });

      setMarksObtained(result.marksObtained);
      setFeedback(result.feedback);
      setSuggestions(result.suggestions);
      setShowFeedback(true);

      // Save attempt to database
      if (user) {
        await trpc.exam.saveAttempt.useMutation().mutateAsync({
          questionId: question!.id,
          studentAnswer: userAnswer,
          attemptNumber,
          marksObtained: result.marksObtained,
          totalMarks: question!.marks,
          aiGradingFeedback: result.feedback,
          improvementSuggestions: result.suggestions,
        });
      }

      toast.success(`Graded! You scored ${result.marksObtained}/${question!.marks} marks`);
    } catch (error) {
      toast.error("Failed to grade answer. Please try again.");
      console.error(error);
    } finally {
      setIsGrading(false);
    }
  }

  function handleRetake() {
    if (canRetake) {
      setAttemptNumber(attemptNumber + 1);
      setUserAnswer("");
      setShowFeedback(false);
      setMarksObtained(null);
      setFeedback("");
      setSuggestions("");
      toast.success(`Attempt ${attemptNumber + 1} of 3`);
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
            <Badge variant="outline">Attempt {attemptNumber}/3</Badge>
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
            </div>

            {/* Answer Input */}
            <div className="bg-white rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-3">Your Answer (Attempt {attemptNumber})</h3>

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
                  disabled={isGrading}
                />
              )}

              <div className="flex gap-3 mt-4">
                <Button
                  onClick={submitAnswer}
                  disabled={isGrading}
                  className="flex-1"
                  size="lg"
                >
                  {isGrading ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Grading...</>
                  ) : (
                    "Submit & Grade"
                  )}
                </Button>
                {canRetake && showFeedback && (
                  <Button
                    onClick={handleRetake}
                    variant="outline"
                    size="lg"
                    className="gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> Retake
                  </Button>
                )}
              </div>
            </div>

            {/* Feedback Section */}
            {showFeedback && (
              <div className="space-y-4">
                {/* Score Card */}
                <div className={cn(
                  "rounded-xl border-2 p-6",
                  marksObtained === question!.marks
                    ? "bg-emerald-50 border-emerald-200"
                    : marksObtained! > 0
                    ? "bg-amber-50 border-amber-200"
                    : "bg-red-50 border-red-200"
                )}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-foreground">Your Score</h3>
                    <div className="text-3xl font-bold text-indigo-600">
                      {marksObtained}/{question!.marks}
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${(marksObtained! / question!.marks) * 100}%` }}
                    />
                  </div>
                </div>

                {/* AI Feedback */}
                {feedback && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                    <div className="flex items-start gap-3 mb-3">
                      <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <h3 className="font-semibold text-blue-900">AI Feedback</h3>
                    </div>
                    <div className="text-blue-800 text-sm prose prose-sm">
                      <Streamdown>{feedback}</Streamdown>
                    </div>
                  </div>
                )}

                {/* Improvement Suggestions */}
                {suggestions && (
                  <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-6">
                    <div className="flex items-start gap-3 mb-3">
                      <AlertCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <h3 className="font-semibold text-purple-900">How to Improve</h3>
                    </div>
                    <div className="text-purple-800 text-sm prose prose-sm">
                      <Streamdown>{suggestions}</Streamdown>
                    </div>
                  </div>
                )}

                {/* Retake Info */}
                {canRetake ? (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-700">
                    You have {3 - attemptNumber} attempt{3 - attemptNumber !== 1 ? "s" : ""} remaining. Click "Retake" to try again.
                  </div>
                ) : (
                  <div className="bg-gray-100 border border-gray-300 rounded-xl p-4 text-sm text-gray-700">
                    You've used all 3 attempts. Review the mark scheme below for the expected answer.
                  </div>
                )}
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

            {/* Mark Scheme Toggle */}
            <div className="bg-white rounded-xl border border-border p-5">
              <Button
                onClick={() => setShowMarkScheme(!showMarkScheme)}
                variant="outline"
                className="w-full gap-2 justify-center"
              >
                {showMarkScheme ? (
                  <><EyeOff className="w-4 h-4" /> Hide Mark Scheme</>
                ) : (
                  <><Eye className="w-4 h-4" /> Show Mark Scheme</>
                )}
              </Button>
            </div>

            {/* Mark Scheme */}
            {showMarkScheme && (
              <div className="bg-white rounded-xl border border-border p-5">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Mark Scheme
                </h3>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm text-emerald-800 whitespace-pre-wrap font-mono">
                  {question.markScheme}
                </div>
              </div>
            )}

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
                  Sign in to get AI-powered feedback and track your progress.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
