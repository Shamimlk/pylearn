import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white mt-auto">
      <div className="container py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white text-sm">🐍</span>
            </div>
            <div>
              <span className="font-bold text-foreground text-sm">PyLearn</span>
              <span className="text-muted-foreground text-sm"> — GCSE Python Learning Platform</span>
            </div>
          </div>

          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link href="/courses" className="hover:text-foreground transition-colors">Courses</Link>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
          </nav>

          <p className="text-sm text-muted-foreground">
            Made by{" "}
            <span className="font-semibold text-primary">Ehtesham Malik Innovations</span>
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          Aligned with GCSE Computer Science &amp; Cambridge IGCSE Computer Science syllabi.
          Designed for students aged 11–16.
        </div>
      </div>
    </footer>
  );
}
