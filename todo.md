# PyLearn – GCSE Python Learning Platform TODO

## Phase 1: Database & Backend
- [x] Database schema: users, progress, quiz_attempts, badges
- [x] Curriculum data structure (15 topics, 3 levels)
- [x] tRPC routers: curriculum, progress, quiz, badges
- [x] DB push and migration

## Phase 2: Layout & Theme
- [x] Global CSS theme (elegant, kid-friendly palette)
- [x] Top navigation with auth state
- [x] App.tsx routes wiring
- [x] Responsive layout shell

## Phase 3: Homepage & Courses
- [x] Hero section with CTA
- [x] 3 course level cards (Foundation, Intermediate, Advanced)
- [x] Curriculum overview / topic listing page
- [x] Individual topic card components

## Phase 4: Lesson Page & IDE
- [x] Lesson content renderer (theory + examples)
- [x] Pyodide in-browser Python IDE integration
- [x] Code editor with syntax highlighting (CodeMirror)
- [x] Run button, output console, error display
- [x] Hint system and solution reveal
- [x] Reset code button
- [x] Mark lesson complete on exercise finish

## Phase 5: Dashboard & Progress
- [x] Student dashboard page
- [x] Progress bars per level/topic
- [x] Completed lessons count
- [x] Recent activity feed
- [x] Badge/achievement display
- [x] Continue learning button

## Phase 6: Quiz & Assessments
- [x] Quiz page with multiple choice questions
- [x] Code output prediction questions
- [x] Score calculation and display
- [x] Quiz attempt saving to DB
- [x] Pass/fail feedback with review

## Phase 7: Polish & Delivery
- [x] Vitest tests for backend routers (18 tests passing)
- [x] Mobile responsiveness check
- [x] Footer with "Made by Ehtesham Malik Innovations"
- [x] Final checkpoint and publish


## Phase 8: OCR Exam Practice (NEW)
- [x] OCR exam questions data (covering all 15 topics, multiple difficulty levels)
- [x] Exam Practice page with question browser and filtering
- [x] Exam question detail view with live feedback
- [x] Mark scheme display and explanation
- [x] Topic-based revision practice
- [x] Navbar link to OCR Exam Practice
- [x] Dashboard integration showing exam practice stats


## Phase 9: AI Grading & Enhanced Exam Practice
- [x] Hide/show mark scheme toggle on exam question page
- [x] Retake system (3 attempts per question)
- [x] Store exam attempts in database
- [x] AI-powered answer grading using LLM
- [x] Live feedback generation based on mark scheme
- [x] Improvement suggestions from AI
- [x] Exam attempt history tracking

## Phase 10: Teacher Dashboard & Class Management
- [x] Teacher role and permissions system
- [x] Class creation and management
- [x] Generate unique class codes for students
- [x] Student enrollment via class code
- [x] Teacher dashboard main page
- [x] Teacher progress view (past papers)
- [x] Teacher progress view (topic-wise)
- [x] View individual student progress

## Phase 11: Enhanced Progress Tracking
- [x] Student marks per topic display
- [x] Exam attempt history in progress page
- [x] Topic-wise score breakdown
- [x] Exam paper results and scores
- [x] Retake attempt tracking
