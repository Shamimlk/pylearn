import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, BookOpen, BarChart3, Plus, Copy, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function TeacherDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [classes, setClasses] = useState<any[]>([
    { id: 1, name: "Year 10 Computer Science", code: "CS10GCSE", students: 28 },
    { id: 2, name: "Year 11 Python Prep", code: "PY11PREP", students: 15 },
  ]);
  const [showCreateClass, setShowCreateClass] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isAuthenticated || user?.role !== "teacher") {
    return (
      <div className="container py-16 text-center">
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-8 max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-amber-600 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-amber-900 mb-2">Access Denied</h1>
          <p className="text-amber-800 mb-6">This page is only available to teachers. Contact your administrator to enable teacher mode.</p>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  function copyClassCode(code: string) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    toast.success("Class code copied!");
  }

  function createClass() {
    if (!newClassName.trim()) {
      toast.error("Please enter a class name");
      return;
    }
    const newCode = newClassName.substring(0, 3).toUpperCase() + Math.random().toString(36).substring(2, 8).toUpperCase();
    const newClass = {
      id: classes.length + 1,
      name: newClassName,
      code: newCode,
      students: 0,
    };
    setClasses([...classes, newClass]);
    setNewClassName("");
    setShowCreateClass(false);
    toast.success("Class created successfully!");
  }

  return (
    <div className="page-enter min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="container py-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Teacher Dashboard</h1>
                <p className="text-muted-foreground">Manage your classes and monitor student progress</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <Tabs defaultValue="classes" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="classes">My Classes</TabsTrigger>
            <TabsTrigger value="progress">Student Progress</TabsTrigger>
          </TabsList>

          {/* Classes Tab */}
          <TabsContent value="classes" className="space-y-6 mt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Your Classes</h2>
              <Button onClick={() => setShowCreateClass(!showCreateClass)} className="gap-2">
                <Plus className="w-4 h-4" /> Create Class
              </Button>
            </div>

            {/* Create Class Form */}
            {showCreateClass && (
              <div className="bg-white rounded-xl border border-border p-6">
                <h3 className="font-semibold text-foreground mb-4">Create New Class</h3>
                <div className="flex gap-3">
                  <Input
                    placeholder="Enter class name (e.g., Year 10 Computer Science)"
                    value={newClassName}
                    onChange={e => setNewClassName(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={createClass}>Create</Button>
                  <Button variant="outline" onClick={() => setShowCreateClass(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {/* Classes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {classes.map(cls => (
                <div key={cls.id} className="bg-white rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">{cls.name}</h3>
                      <p className="text-sm text-muted-foreground">Class Code</p>
                    </div>
                    <Badge variant="secondary">{cls.students} students</Badge>
                  </div>

                  {/* Class Code */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Share this code with students:</div>
                      <div className="text-2xl font-bold text-indigo-600 font-mono">{cls.code}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyClassCode(cls.code)}
                      className="gap-1"
                    >
                      {copiedCode === cls.code ? (
                        <><Check className="w-4 h-4" /> Copied</>
                      ) : (
                        <><Copy className="w-4 h-4" /> Copy</>
                      )}
                    </Button>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link href={`/teacher-progress/${cls.id}`} className="flex-1">
                      <Button variant="outline" className="w-full gap-2">
                        <BarChart3 className="w-4 h-4" /> View Progress
                      </Button>
                    </Link>
                    <Link href={`/class-students/${cls.id}`} className="flex-1">
                      <Button variant="outline" className="w-full gap-2">
                        <Users className="w-4 h-4" /> View Students
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {classes.length === 0 && (
              <div className="bg-white rounded-xl border border-border p-12 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-1">No classes yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Create your first class to start teaching</p>
                <Button onClick={() => setShowCreateClass(true)}>Create Class</Button>
              </div>
            )}
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6 mt-6">
            <h2 className="text-2xl font-bold text-foreground">Overall Class Progress</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl border border-border p-6">
                <div className="text-sm text-muted-foreground mb-1">Total Students</div>
                <div className="text-3xl font-bold text-indigo-600">{classes.reduce((sum, c) => sum + c.students, 0)}</div>
              </div>
              <div className="bg-white rounded-xl border border-border p-6">
                <div className="text-sm text-muted-foreground mb-1">Active Classes</div>
                <div className="text-3xl font-bold text-emerald-600">{classes.length}</div>
              </div>
              <div className="bg-white rounded-xl border border-border p-6">
                <div className="text-sm text-muted-foreground mb-1">Avg. Exam Score</div>
                <div className="text-3xl font-bold text-amber-600">72%</div>
              </div>
            </div>

            {/* Class Progress Table */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-secondary border-b border-border">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Class Name</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Students</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Avg. Score</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Completion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map(cls => (
                      <tr key={cls.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-foreground">{cls.name}</td>
                        <td className="px-6 py-4 text-muted-foreground">{cls.students}</td>
                        <td className="px-6 py-4">
                          <Badge className="bg-amber-100 text-amber-700">68%</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600" style={{ width: "65%" }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
