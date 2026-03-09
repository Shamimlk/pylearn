import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Courses from "./pages/Courses";
import TopicPage from "./pages/TopicPage";
import LessonPage from "./pages/LessonPage";
import Dashboard from "./pages/Dashboard";
import Progress from "./pages/Progress";
import QuizPage from "./pages/QuizPage";
import ExamPractice from "./pages/ExamPractice";
import ExamQuestion from "./pages/ExamQuestion";
import ExamQuestionEnhanced from "./pages/ExamQuestionEnhanced";
import TeacherDashboard from "./pages/TeacherDashboard";
import ClassEnrollment from "./pages/ClassEnrollment";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/courses" component={Courses} />
      <Route path="/courses/:level" component={Courses} />
      <Route path="/topic/:topicId" component={TopicPage} />
      <Route path="/lesson/:topicId/:lessonId" component={LessonPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/progress" component={Progress} />
      <Route path="/quiz/:quizId" component={QuizPage} />
      <Route path="/exam-practice" component={ExamPractice} />
      <Route path="/exam-question/:questionId" component={ExamQuestion} />
      <Route path="/exam-question-enhanced/:questionId" component={ExamQuestionEnhanced} />
      <Route path="/teacher-dashboard" component={TeacherDashboard} />
      <Route path="/class-enrollment" component={ClassEnrollment} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <div className="min-h-screen flex flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <Router />
            </main>
            <Footer />
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
