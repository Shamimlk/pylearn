import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertCircle, CheckCircle2, Users } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function ClassEnrollment() {
  const { isAuthenticated } = useAuth();
  const [classCode, setClassCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="container py-16 text-center">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-8 max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-blue-600 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Sign In Required</h1>
          <p className="text-blue-800 mb-6">Please sign in to enroll in a class.</p>
          <Button onClick={() => { window.location.href = getLoginUrl(); }}>Sign In</Button>
        </div>
      </div>
    );
  }

  async function handleEnroll() {
    if (!classCode.trim()) {
      toast.error("Please enter a class code");
      return;
    }

    setIsSubmitting(true);
    try {
      // In a real app, call tRPC to enroll
      // await trpc.class.enrollByCode.mutate({ classCode });
      
      // Simulate enrollment
      await new Promise(resolve => setTimeout(resolve, 1000));
      setEnrolled(true);
      toast.success("Successfully enrolled in class!");
      setClassCode("");
    } catch (error) {
      toast.error("Invalid class code or enrollment failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-enter min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="container py-16">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Join a Class</h1>
            <p className="text-muted-foreground">Enter the class code your teacher provided</p>
          </div>

          {/* Enrollment Card */}
          <div className="bg-white rounded-2xl border-2 border-border shadow-lg p-8 space-y-6">
            {!enrolled ? (
              <>
                <div>
                  <label className="text-sm font-semibold text-foreground block mb-2">
                    Class Code
                  </label>
                  <Input
                    placeholder="e.g., CS10GCSE"
                    value={classCode}
                    onChange={e => setClassCode(e.target.value.toUpperCase())}
                    disabled={isSubmitting}
                    className="text-center text-lg font-mono tracking-widest"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Ask your teacher for the class code
                  </p>
                </div>

                <Button
                  onClick={handleEnroll}
                  disabled={isSubmitting}
                  className="w-full"
                  size="lg"
                >
                  {isSubmitting ? "Enrolling..." : "Enroll in Class"}
                </Button>

                <Link href="/dashboard">
                  <Button variant="outline" className="w-full">
                    Back to Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <div className="text-center py-6">
                  <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-foreground mb-2">Enrollment Successful!</h2>
                  <p className="text-muted-foreground mb-6">
                    You've been added to the class. You can now see class assignments and track your progress.
                  </p>
                </div>

                <Link href="/dashboard">
                  <Button className="w-full" size="lg">
                    Go to Dashboard
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setEnrolled(false);
                    setClassCode("");
                  }}
                >
                  Enroll in Another Class
                </Button>
              </>
            )}
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
            <p className="font-semibold mb-2">How it works:</p>
            <ul className="space-y-1 text-xs">
              <li>• Your teacher creates a class and generates a unique code</li>
              <li>• You enter the code here to join the class</li>
              <li>• Your teacher can then see your progress and exam scores</li>
              <li>• You can be part of multiple classes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
