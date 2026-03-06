import { useParams, Link } from "wouter";
import { CURRICULUM } from "../../../shared/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  Eye,
  EyeOff,
  BookOpen,
  Code2,
  Terminal,
  Loader2,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import ReactMarkdown from "react-markdown";

// ─── Pyodide loader ──────────────────────────────────────────────────────────
declare global {
  interface Window {
    loadPyodide: (config?: { indexURL?: string }) => Promise<PyodideInterface>;
    pyodide?: PyodideInterface;
  }
}
interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (text: string) => void }) => void;
  setStderr: (opts: { batched: (text: string) => void }) => void;
}

function usePyodide() {
  const [pyodide, setPyodide] = useState<PyodideInterface | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (window.pyodide) { setPyodide(window.pyodide); return; }
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      if (!document.getElementById("pyodide-script")) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.id = "pyodide-script";
          script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.0/full/pyodide.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Pyodide"));
          document.head.appendChild(script);
        });
      }
      const py = await window.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.0/full/",
      });
      window.pyodide = py;
      setPyodide(py);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load Python runtime");
    } finally {
      setLoading(false);
    }
  }, [loading]);

  return { pyodide, loading, error, load };
}

// ─── Markdown renderer ───────────────────────────────────────────────────────
function LessonContent({ content }: { content: string }) {
  return (
    <div className="lesson-prose">
      <ReactMarkdown
        components={{
          code({ className, children, ...props }: React.ComponentPropsWithoutRef<"code"> & { className?: string; children?: React.ReactNode }) {
            const isBlock = className?.includes("language-");
            if (isBlock) {
              return (
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 my-4 overflow-x-auto">
                  <code className="font-mono text-sm leading-relaxed">{children}</code>
                </pre>
              );
            }
            return <code className="bg-muted text-primary font-mono text-sm px-1.5 py-0.5 rounded" {...props}>{children}</code>;
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-4">
                <table className="w-full border-collapse">{children}</table>
              </div>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

// ─── Main LessonPage ─────────────────────────────────────────────────────────
export default function LessonPage() {
  const { topicId, lessonId } = useParams<{ topicId: string; lessonId: string }>();
  const { isAuthenticated } = useAuth();
  const { pyodide, loading: pyLoading, error: pyError, load: loadPyodide } = usePyodide();

  const topic = CURRICULUM.find(t => t.id === topicId);
  const lesson = topic?.lessons.find(l => l.id === lessonId);

  const [tab, setTab] = useState<"theory" | "exercise">("theory");
  const [editorCode, setEditorCode] = useState("");
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [exerciseDone, setExerciseDone] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  const { data: progressData, refetch: refetchProgress } = trpc.progress.getMyProgress.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const markComplete = trpc.progress.markLessonComplete.useMutation({
    onSuccess: () => {
      refetchProgress();
      toast.success("Lesson marked as complete! 🎉", { description: "Keep up the great work!" });
    },
  });

  useEffect(() => {
    if (lesson) {
      setEditorCode(lesson.exercise.starterCode);
      setOutput([]);
      setShowHint(false);
      setShowSolution(false);
      setExerciseDone(false);
    }
  }, [lesson]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  // Auto-load Pyodide when switching to exercise tab
  useEffect(() => {
    if (tab === "exercise" && !pyodide && !pyLoading) {
      loadPyodide();
    }
  }, [tab, pyodide, pyLoading, loadPyodide]);

  const isLessonCompleted = progressData?.some(p => p.lessonId === lessonId && p.completed);

  // Find next lesson
  const allLessons = CURRICULUM.flatMap(t => t.lessons.map(l => ({ ...l, topicId: t.id })));
  const currentIdx = allLessons.findIndex(l => l.id === lessonId);
  const nextLesson = allLessons[currentIdx + 1];

  async function runCode() {
    if (!pyodide) {
      toast.error("Python runtime is still loading. Please wait...");
      return;
    }
    setIsRunning(true);
    setOutput([]);

    const lines: string[] = [];

    pyodide.setStdout({ batched: (text) => { lines.push(text); } });
    pyodide.setStderr({ batched: (text) => { lines.push(`ERROR: ${text}`); } });

    try {
      await pyodide.runPythonAsync(editorCode);
      setOutput(lines.length > 0 ? lines : ["(No output)"]);
      setExerciseDone(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setOutput([`SyntaxError or RuntimeError:\n${msg}`]);
    } finally {
      setIsRunning(false);
    }
  }

  function resetCode() {
    if (lesson) {
      setEditorCode(lesson.exercise.starterCode);
      setOutput([]);
      setExerciseDone(false);
    }
  }

  function handleMarkComplete() {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    markComplete.mutate({
      topicId: topicId!,
      lessonId: lessonId!,
      exerciseCompleted: exerciseDone,
    });
  }

  if (!topic || !lesson) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Lesson not found</h1>
        <Link href="/courses"><Button>Back to Courses</Button></Link>
      </div>
    );
  }

  const levelColors: Record<string, string> = {
    foundation: "bg-emerald-100 text-emerald-700",
    intermediate: "bg-blue-100 text-blue-700",
    advanced: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="page-enter min-h-screen bg-gray-50">
      {/* Breadcrumb header */}
      <div className="bg-white border-b border-border sticky top-16 z-40">
        <div className="container py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Link href={`/courses/${topic.level}`}>
              <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                {topic.level.charAt(0).toUpperCase() + topic.level.slice(1)}
              </span>
            </Link>
            <span className="text-muted-foreground">/</span>
            <Link href={`/topic/${topicId}`}>
              <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer truncate max-w-[120px]">
                {topic.title}
              </span>
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-foreground font-medium truncate max-w-[160px]">{lesson.title}</span>
          </div>

          <div className="flex items-center gap-2">
            {isLessonCompleted ? (
              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Completed
              </Badge>
            ) : (
              <Button
                size="sm"
                onClick={handleMarkComplete}
                disabled={markComplete.isPending}
                className="gap-1.5"
              >
                {markComplete.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Mark Complete
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container py-6 max-w-6xl">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-6 items-start">

          {/* ─── Left: Theory + Exercise tabs ─── */}
          <div className="space-y-4">
            {/* Lesson title */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{topic.icon}</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${levelColors[topic.level]}`}>
                  {topic.title}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">{lesson.title}</h1>
            </div>

            <Tabs value={tab} onValueChange={(v) => setTab(v as "theory" | "exercise")}>
              <TabsList className="w-full">
                <TabsTrigger value="theory" className="flex-1 gap-2">
                  <BookOpen className="w-4 h-4" /> Theory
                </TabsTrigger>
                <TabsTrigger value="exercise" className="flex-1 gap-2">
                  <Code2 className="w-4 h-4" /> Exercise
                </TabsTrigger>
              </TabsList>

              <TabsContent value="theory" className="mt-4">
                <div className="bg-white rounded-2xl border border-border p-6">
                  <LessonContent content={lesson.theory} />
                </div>
              </TabsContent>

              <TabsContent value="exercise" className="mt-4">
                <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
                  {/* Exercise description */}
                  <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                    <h3 className="font-semibold text-indigo-900 mb-1 flex items-center gap-2">
                      <Code2 className="w-4 h-4" />
                      {lesson.exercise.title}
                    </h3>
                    <p className="text-indigo-800 text-sm leading-relaxed">{lesson.exercise.description}</p>
                  </div>

                  {/* Hint */}
                  <div>
                    <button
                      onClick={() => setShowHint(!showHint)}
                      className="flex items-center gap-2 text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors"
                    >
                      <Lightbulb className="w-4 h-4" />
                      {showHint ? "Hide hint" : "Show hint"}
                    </button>
                    {showHint && (
                      <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                        💡 {lesson.exercise.hint}
                      </div>
                    )}
                  </div>

                  {/* Solution */}
                  <div>
                    <button
                      onClick={() => setShowSolution(!showSolution)}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground font-medium transition-colors"
                    >
                      {showSolution ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      {showSolution ? "Hide solution" : "View solution"}
                    </button>
                    {showSolution && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-border">
                        <div className="bg-slate-800 px-4 py-2 text-xs text-slate-400 font-mono">Solution</div>
                        <CodeMirror
                          value={lesson.exercise.solution}
                          theme={oneDark}
                          extensions={[python()]}
                          editable={false}
                          basicSetup={{ lineNumbers: true, foldGutter: false }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-2">
              <Link href={`/topic/${topicId}`}>
                <Button variant="outline" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back to Topic
                </Button>
              </Link>
              {nextLesson && (
                <Link href={`/lesson/${nextLesson.topicId}/${nextLesson.id}`}>
                  <Button size="sm" className="gap-2">
                    Next Lesson <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* ─── Right: Python IDE ─── */}
          <div className="space-y-3 lg:sticky lg:top-32">
            {/* Code editor */}
            <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
              {/* Editor header */}
              <div className="bg-slate-800 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <span className="text-slate-400 text-xs font-mono ml-2">main.py</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={resetCode}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-xs transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>
              </div>

              <CodeMirror
                value={editorCode}
                onChange={setEditorCode}
                theme={oneDark}
                extensions={[python()]}
                minHeight="280px"
                maxHeight="400px"
                basicSetup={{
                  lineNumbers: true,
                  highlightActiveLineGutter: true,
                  highlightSpecialChars: true,
                  foldGutter: false,
                  autocompletion: true,
                }}
              />
            </div>

            {/* Run button */}
            <div className="flex gap-2">
              {!pyodide ? (
                <Button
                  className="flex-1 gap-2"
                  onClick={loadPyodide}
                  disabled={pyLoading}
                  variant="outline"
                >
                  {pyLoading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Loading Python...</>
                  ) : (
                    <><Play className="w-4 h-4" /> Load Python Runtime</>
                  )}
                </Button>
              ) : (
                <Button
                  className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={runCode}
                  disabled={isRunning}
                >
                  {isRunning ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Running...</>
                  ) : (
                    <><Play className="w-4 h-4" /> Run Code</>
                  )}
                </Button>
              )}
            </div>

            {pyError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                ⚠️ {pyError}
              </div>
            )}

            {/* Output console */}
            <div className="rounded-2xl overflow-hidden border border-border">
              <div className="bg-slate-900 px-4 py-2.5 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400 text-xs font-mono">Output Console</span>
                {output.length > 0 && (
                  <button
                    onClick={() => setOutput([])}
                    className="ml-auto text-slate-500 hover:text-slate-300 text-xs transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div
                ref={outputRef}
                className="bg-slate-950 p-4 min-h-[140px] max-h-[280px] overflow-y-auto font-mono text-sm"
              >
                {output.length === 0 ? (
                  <span className="text-slate-600">
                    {pyodide ? "Click 'Run Code' to see output here..." : "Load the Python runtime to start coding."}
                  </span>
                ) : (
                  output.map((line, i) => (
                    <div
                      key={i}
                      className={line.startsWith("ERROR:") || line.startsWith("SyntaxError") ? "text-red-400" : "text-emerald-400"}
                    >
                      {line}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Example code */}
            <div className="rounded-2xl overflow-hidden border border-border">
              <div className="bg-slate-800 px-4 py-2.5 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400 text-xs font-mono">Example Code</span>
                <button
                  onClick={() => setEditorCode(lesson.codeExample)}
                  className="ml-auto text-slate-500 hover:text-slate-300 text-xs transition-colors"
                >
                  Load into editor
                </button>
              </div>
              <CodeMirror
                value={lesson.codeExample}
                theme={oneDark}
                extensions={[python()]}
                editable={false}
                maxHeight="200px"
                basicSetup={{ lineNumbers: true, foldGutter: false }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
