import { useParams, Link } from "wouter";
import { QUIZZES } from "../../../shared/curriculum";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Trophy,
  RotateCcw,
  Code2,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";

type QuizState = "start" | "question" | "review" | "results";

export default function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const { isAuthenticated } = useAuth();
  const quiz = QUIZZES.find(q => q.id === quizId);

  const [state, setState] = useState<QuizState>("start");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const submitAttempt = trpc.quiz.submitAttempt.useMutation({
    onSuccess: () => {
      setState("results");
    },
    onError: () => {
      setState("results");
    },
  });

  if (!quiz) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Quiz not found</h1>
        <Link href="/courses"><Button>Back to Courses</Button></Link>
      </div>
    );
  }

  const question = quiz.questions[currentQ];
  const totalQ = quiz.questions.length;
  const progressPct = Math.round((currentQ / totalQ) * 100);

  function startQuiz() {
    setAnswers([]);
    setCurrentQ(0);
    setSelected(null);
    setShowExplanation(false);
    setState("question");
  }

  function handleAnswer(idx: number) {
    if (selected !== null) return; // already answered
    setSelected(idx);
    setShowExplanation(true);
  }

  function nextQuestion() {
    const newAnswers = [...answers, selected ?? -1];
    setAnswers(newAnswers);
    setSelected(null);
    setShowExplanation(false);

    if (currentQ + 1 >= totalQ) {
      // Submit
        const score = newAnswers.filter((a, i) => a === quiz!.questions[i].correctIndex).length;
      if (isAuthenticated) {
        submitAttempt.mutate({
          quizId,
          answers: newAnswers,
          score,
          totalQuestions: totalQ,
        });
      } else {
        setState("results");
      }
    } else {
      setCurrentQ(currentQ + 1);
    }
  }

  // ─── Results ──────────────────────────────────────────────────────────────
  if (state === "results") {
    const score = answers.filter((a, i) => a === quiz.questions[i].correctIndex).length;
    const pct = Math.round((score / totalQ) * 100);
    const passed = pct >= 60;

    return (
      <div className="page-enter container py-12 max-w-2xl">
        <div className="bg-white rounded-2xl border border-border p-8 text-center">
          <div className="text-6xl mb-4">{passed ? "🎉" : "📚"}</div>
          <h1 className="text-3xl font-bold mb-2">{passed ? "Well Done!" : "Keep Practising!"}</h1>
          <p className="text-muted-foreground mb-6">
            {passed
              ? "You passed the quiz! Great work on your Python knowledge."
              : "Don't worry — review the topics and try again. You can do it!"}
          </p>

          <div className="flex items-center justify-center gap-8 mb-8">
            <div className="text-center">
              <div className="text-5xl font-bold text-primary">{score}/{totalQ}</div>
              <div className="text-sm text-muted-foreground mt-1">Questions Correct</div>
            </div>
            <div className="text-center">
              <div className={cn("text-5xl font-bold", passed ? "text-emerald-600" : "text-red-500")}>{pct}%</div>
              <div className="text-sm text-muted-foreground mt-1">Score</div>
            </div>
          </div>

          <div className="mb-8">
            <Progress value={pct} className="h-3 mb-2" />
            <Badge className={passed ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-red-100 text-red-700 border-red-200"}>
              {passed ? "✓ Passed (60% required)" : "✗ Not yet passed (60% required)"}
            </Badge>
          </div>

          {/* Question review */}
          <div className="text-left space-y-3 mb-8">
            <h3 className="font-semibold text-foreground">Question Review</h3>
            {quiz.questions.map((q, i) => {
              const correct = answers[i] === q.correctIndex;
              return (
                <div key={q.id} className={cn(
                  "p-3 rounded-xl border text-sm",
                  correct ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
                )}>
                  <div className="flex items-start gap-2">
                    {correct
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      : <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />}
                    <div>
                      <div className={cn("font-medium", correct ? "text-emerald-800" : "text-red-800")}>
                        Q{i + 1}: {q.question}
                      </div>
                      {!correct && (
                        <div className="text-red-700 text-xs mt-1">
                          Correct answer: <strong>{q.options[q.correctIndex]}</strong>
                        </div>
                      )}
                      <div className="text-muted-foreground text-xs mt-1">{q.explanation}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={startQuiz} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Try Again
            </Button>
            <Link href="/courses">
              <Button className="gap-2">
                Back to Courses <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Start screen ─────────────────────────────────────────────────────────
  if (state === "start") {
    const levelName = quizId.replace("quiz-", "").replace("-", " ").replace(/\b\w/g, c => c.toUpperCase());
    return (
      <div className="page-enter container py-12 max-w-xl">
        <div className="bg-white rounded-2xl border border-border p-8 text-center">
          <div className="text-5xl mb-4">📝</div>
          <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>
          <p className="text-muted-foreground mb-6">
            Test your {levelName} Python knowledge with {totalQ} questions.
            You need 60% or above to pass.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8 text-center">
            {[
              { label: "Questions", value: totalQ },
              { label: "Pass Mark", value: "60%" },
              { label: "Time Limit", value: "None" },
            ].map(s => (
              <div key={s.label} className="bg-secondary rounded-xl p-3">
                <div className="text-xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          {!isAuthenticated && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
              ⚠️ Sign in to save your quiz results and earn badges.
            </div>
          )}

          <Button size="lg" onClick={startQuiz} className="gap-2 px-8">
            Start Quiz <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  // ─── Question screen ──────────────────────────────────────────────────────
  const isCorrect = selected === question.correctIndex;

  return (
    <div className="page-enter container py-8 max-w-2xl">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>Question {currentQ + 1} of {totalQ}</span>
          <span>{progressPct}% complete</span>
        </div>
        <Progress value={progressPct} className="h-2" />
      </div>

      <div className="bg-white rounded-2xl border border-border p-6 md:p-8">
        {/* Question type badge */}
        <div className="flex items-center gap-2 mb-4">
          {question.type === "code_output" ? (
            <Badge variant="secondary" className="gap-1.5">
              <Code2 className="w-3.5 h-3.5" /> Code Output
            </Badge>
          ) : (
            <Badge variant="secondary">Multiple Choice</Badge>
          )}
        </div>

        {/* Question text */}
        <h2 className="text-lg font-semibold text-foreground mb-4">{question.question}</h2>

        {/* Code snippet */}
        {question.code && (
          <div className="mb-5 rounded-xl overflow-hidden border border-border">
            <CodeMirror
              value={question.code}
              theme={oneDark}
              extensions={[python()]}
              editable={false}
              basicSetup={{ lineNumbers: false, foldGutter: false }}
              maxHeight="160px"
            />
          </div>
        )}

        {/* Answer options */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, idx) => {
            let variant: "default" | "correct" | "wrong" | "neutral" = "neutral";
            if (selected !== null) {
              if (idx === question.correctIndex) variant = "correct";
              else if (idx === selected) variant = "wrong";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={selected !== null}
                className={cn(
                  "w-full text-left p-4 rounded-xl border-2 transition-all font-medium text-sm",
                  selected === null
                    ? "border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer"
                    : variant === "correct"
                    ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                    : variant === "wrong"
                    ? "border-red-400 bg-red-50 text-red-800"
                    : "border-border bg-secondary text-muted-foreground cursor-not-allowed"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                    selected === null ? "bg-secondary text-muted-foreground" :
                    variant === "correct" ? "bg-emerald-500 text-white" :
                    variant === "wrong" ? "bg-red-500 text-white" :
                    "bg-muted text-muted-foreground"
                  )}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span>{option}</span>
                  {selected !== null && variant === "correct" && <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto" />}
                  {selected !== null && variant === "wrong" && <XCircle className="w-4 h-4 text-red-500 ml-auto" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div className={cn(
            "p-4 rounded-xl border mb-6 text-sm",
            isCorrect ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
          )}>
            <div className="flex items-start gap-2">
              {isCorrect
                ? <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                : <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
              <div>
                <div className="font-semibold mb-1">{isCorrect ? "Correct!" : "Not quite."}</div>
                <div>{question.explanation}</div>
              </div>
            </div>
          </div>
        )}

        {/* Next button */}
        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            {answers.filter((a, i) => a === quiz.questions[i]?.correctIndex).length} correct so far
          </div>
          {selected !== null && (
            <Button onClick={nextQuestion} disabled={submitAttempt.isPending} className="gap-2">
              {submitAttempt.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
              ) : currentQ + 1 >= totalQ ? (
                <><Trophy className="w-4 h-4" /> Finish Quiz</>
              ) : (
                <>Next Question <ArrowRight className="w-4 h-4" /></>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
