import { useState, useEffect, useRef } from "react";
import {
  Laptop,
  Atom,
  Compass,
  Map,
  Film,
  Brain,
  Timer,
  Save,
  RotateCcw,
  FileText,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle,
  Download,
  AlertTriangle,
  Moon,
  Sun,
  Play,
  Check,
  X,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Question, QuizConfig, QuizSession, QuizResult } from "./types";
import { CATEGORIES, generateOfflineQuiz } from "./data";
import ResultChart from "./components/ResultChart";
import ReviewSection from "./components/ReviewSection";

export default function App() {
  // Theme state
  const [isLightMode, setIsLightMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("quiz_theme");
    return saved !== "dark";
  });

  // Quiz state machine
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [showActiveReview, setShowActiveReview] = useState<boolean>(false);

  // Setup form states
  const [topicInput, setTopicInput] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("tech");
  const [difficultyLevel, setDifficultyLevel] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [numberOfQuestions, setNumberOfQuestions] = useState<number>(5);

  // Resume status
  const [hasSavedSession, setHasSavedSession] = useState<boolean>(false);

  // Active playing states
  const [currentAnswers, setCurrentAnswers] = useState<{ [qId: string]: string }>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(30); // 30s per question
  const [quizTimerActive, setQuizTimerActive] = useState<boolean>(false);

  // Check for saved session on mount
  useEffect(() => {
    const saved = localStorage.getItem("smart_quiz_saved_session");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as QuizSession;
        if (parsed && !parsed.isCompleted) {
          setHasSavedSession(true);
        }
      } catch (e) {
        localStorage.removeItem("smart_quiz_saved_session");
      }
    }
  }, []);

  // Sync theme to body class
  useEffect(() => {
    const body = document.body;
    const root = document.documentElement;
    if (isLightMode) {
      body.classList.add("light-mode");
      root.classList.add("dark");
      localStorage.setItem("quiz_theme", "light");
    } else {
      body.classList.remove("light-mode");
      root.classList.remove("dark");
      localStorage.setItem("quiz_theme", "dark");
    }
  }, [isLightMode]);

  // Toast notifier helper
  const triggerNotification = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Timer loop for active quiz question
  useEffect(() => {
    let timer: any = null;
    if (quizTimerActive && activeSession && !activeSession.isCompleted) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Out of time for active question
            triggerNotification("Out of time for this question! Jump to next or review.", "info");
            
            // Mark as skipped or empty if not answered
            const activeId = activeSession.questions[currentIdx]?.id;
            if (activeId && !currentAnswers[activeId]) {
              setCurrentAnswers(prevAns => ({ ...prevAns, [activeId]: "" }));
            }
            
            // Move to next question if possible, otherwise keep looking
            if (currentIdx < activeSession.questions.length - 1) {
              setCurrentIdx(idx => idx + 1);
              return 30; // reset
            } else {
              setQuizTimerActive(false);
              return 0;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [quizTimerActive, currentIdx, activeSession, currentAnswers]);

  // Handle question switch
  const handleQuestionIndexChange = (index: number) => {
    if (!activeSession) return;
    setCurrentIdx(index);
    setSecondsLeft(30); // Reset countdown timer for new question
  };

  // Handle saving live progress
  const saveProgressToLocalStorage = () => {
    if (!activeSession) return;

    const sessionToSave: QuizSession = {
      ...activeSession,
      userAnswers: currentAnswers,
      currentQuestionIndex: currentIdx,
      isCompleted: false,
      dateCreated: activeSession.dateCreated || new Date().toISOString()
    };

    localStorage.setItem("smart_quiz_saved_session", JSON.stringify(sessionToSave));
    setHasSavedSession(true);
    triggerNotification("Quiz progress persisted locally!", "success");
  };

  // Handle resuming cached session
  const resumeSavedQuiz = () => {
    const saved = localStorage.getItem("smart_quiz_saved_session");
    if (!saved) return;
    try {
      const session = JSON.parse(saved) as QuizSession;
      setActiveSession(session);
      setCurrentAnswers(session.userAnswers || {});
      setCurrentIdx(session.currentQuestionIndex || 0);
      setSecondsLeft(30);
      setQuizTimerActive(true);
      setShowActiveReview(false);
      triggerNotification("Resumed saved quiz session!", "success");
    } catch (e) {
      triggerNotification("Failed to parse saved session.", "error");
    }
  };

  // Generate quiz: Online (Gemini AI) or Offline (Fallback Bank)
  const handleStartGeneration = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    const quizTitle = topicInput.trim() || `Quiz on ${CATEGORIES.find(c => c.id === selectedCategory)?.name || "General Knowledge"}`;

    const config: QuizConfig = {
      title: quizTitle,
      topic: topicInput.trim() || "General Trivia",
      category: selectedCategory,
      difficulty: difficultyLevel,
      questionCount: numberOfQuestions
    };

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: config.topic,
          category: config.category,
          difficulty: config.difficulty,
          count: config.questionCount
        })
      });

      if (!response.ok) {
        throw new Error("Local server quiz endpoint returned error status.");
      }

      const data = await response.json();

      if (data.success && data.questions && data.questions.length > 0) {
        // Success AI Generated quiz
        const newSession: QuizSession = {
          id: `session-${Date.now()}`,
          config,
          questions: data.questions,
          userAnswers: {},
          timeSpentSeconds: 0,
          timeRemainingPerQuestion: {},
          currentQuestionIndex: 0,
          isCompleted: false,
          dateCreated: new Date().toISOString()
        };

        setActiveSession(newSession);
        setCurrentAnswers({});
        setCurrentIdx(0);
        setSecondsLeft(30);
        setQuizTimerActive(true);
        setShowActiveReview(false);
        triggerNotification("AI Quiz generated successfully!", "success");
      } else {
        // Fallback flag triggered or API key missing
        triggerNotification("No api-key configured on server. Creating quiz offline...", "info");
        const fallbackQuestions = generateOfflineQuiz(selectedCategory, difficultyLevel, numberOfQuestions);
        
        const offlineSession: QuizSession = {
          id: `session-offline-${Date.now()}`,
          config,
          questions: fallbackQuestions,
          userAnswers: {},
          timeSpentSeconds: 0,
          timeRemainingPerQuestion: {},
          currentQuestionIndex: 0,
          isCompleted: false,
          dateCreated: new Date().toISOString()
        };

        setActiveSession(offlineSession);
        setCurrentAnswers({});
        setCurrentIdx(0);
        setSecondsLeft(30);
        setQuizTimerActive(true);
        setShowActiveReview(false);
      }
    } catch (err: any) {
      console.warn("Generating quiz via API failed, loading premium prebuilt bank...", err);
      // Perfect safe fallback behavior
      const offlineQuestions = generateOfflineQuiz(selectedCategory, difficultyLevel, numberOfQuestions);
      const sessionFallback: QuizSession = {
        id: `session-fail-fallback-${Date.now()}`,
        config,
        questions: offlineQuestions,
        userAnswers: {},
        timeSpentSeconds: 0,
        timeRemainingPerQuestion: {},
        currentQuestionIndex: 0,
        isCompleted: false,
        dateCreated: new Date().toISOString()
      };

      setActiveSession(sessionFallback);
      setCurrentAnswers({});
      setCurrentIdx(0);
      setSecondsLeft(30);
      setQuizTimerActive(true);
      setShowActiveReview(false);
      triggerNotification("Quiz initialized via static educational vault.", "success");
    } finally {
      setIsGenerating(false);
    }
  };

  // Submit actual quiz results
  const handleSubmitQuiz = () => {
    if (!activeSession) return;

    setQuizTimerActive(false);

    const finalSession: QuizSession = {
      ...activeSession,
      userAnswers: currentAnswers,
      isCompleted: true
    };

    setActiveSession(finalSession);
    // Remove temporary active draft, but keep record
    localStorage.removeItem("smart_quiz_saved_session");
    setHasSavedSession(false);
    triggerNotification("Quiz submitted successfully! Analytical report compiled.", "success");
  };

  // Reset/Restart entire engine
  const handleResetQuiz = () => {
    setActiveSession(null);
    setCurrentAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(30);
    setQuizTimerActive(false);
    setShowActiveReview(false);
  };

  // Compute live scores and breakdowns
  const computeQuizResult = (): QuizResult => {
    if (!activeSession) {
      return {
        totalQuestions: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        scorePercentage: 0,
        isPassed: false,
        timeTakenMessage: "",
        categoryAnalysis: {},
        difficultyAnalysis: {}
      };
    }

    const questions = activeSession.questions;
    let correctCount = 0;

    const categoryAnalysis: { [cat: string]: { total: number; correct: number } } = {};
    const difficultyAnalysis: { [diff: string]: { total: number; correct: number } } = {};

    questions.forEach((q) => {
      const uAnswer = (currentAnswers[q.id] || "").trim().toLowerCase();
      const correctAnswer = q.answer.trim().toLowerCase();
      const isCorrect = uAnswer === correctAnswer;

      if (isCorrect) {
        correctCount++;
      }

      // Record categorical stats
      const cat = activeSession.config.category;
      if (!categoryAnalysis[cat]) {
        categoryAnalysis[cat] = { total: 0, correct: 0 };
      }
      categoryAnalysis[cat].total += 1;
      if (isCorrect) {
        categoryAnalysis[cat].correct += 1;
      }

      // Record difficulty stats
      const diff = activeSession.config.difficulty;
      if (!difficultyAnalysis[diff]) {
        difficultyAnalysis[diff] = { total: 0, correct: 0 };
      }
      difficultyAnalysis[diff].total += 1;
      if (isCorrect) {
        difficultyAnalysis[diff].correct += 1;
      }
    });

    const percent = Math.round((correctCount / questions.length) * 100);

    return {
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      wrongAnswers: questions.length - correctCount,
      scorePercentage: percent,
      isPassed: percent >= 70,
      timeTakenMessage: "Completed in standard time allocation",
      categoryAnalysis,
      difficultyAnalysis
    };
  };

  const results = computeQuizResult();

  // Helper function to return dynamic icons for categories
  const getCategoryIcon = (catId: string) => {
    switch (catId) {
      case "hns": return <Laptop className="w-5 h-5" />;
      case "webdb": return <Compass className="w-5 h-5" />;
      case "tech": return <Laptop className="w-5 h-5" />;
      case "science": return <Atom className="w-5 h-5" />;
      case "history": return <Compass className="w-5 h-5" />;
      case "geography": return <Map className="w-5 h-5" />;
      case "culture": return <Film className="w-5 h-5" />;
      case "logic": return <Brain className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 transition-colors duration-300 relative select-none">
      
      {/* Dynamic Background Accents */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/10 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-500/10 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Adaptive Layout container */}
      <div className="max-w-4xl mx-auto space-y-6 z-10 relative">

        {/* 1. HEADER BRANDING */}
        <header className="glass rounded-2xl p-4 flex items-center justify-between no-print shadow-xl transition-all">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl text-white shadow-lg shadow-blue-500/25">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Karat Poly Technic College Smart Quiz Generator
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                Autonomous Adaptative Engine & Performance Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark/Light mode selector */}
            <button
              id="theme-toggler"
              onClick={() => setIsLightMode(!isLightMode)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/50 transition-all cursor-pointer"
              title="Toggle Theme Preset"
            >
              {isLightMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* 2. LIVE TOAST NOTIFICATION CONTAINER */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border glass max-w-md w-[90%]"
            >
              {notification.type === "success" && (
                <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400 shrink-0">
                  <Check className="w-4 h-4" />
                </div>
              )}
              {notification.type === "error" && (
                <div className="p-1 rounded-full bg-rose-500/20 text-rose-400 shrink-0">
                  <X className="w-4 h-4" />
                </div>
              )}
              {notification.type === "info" && (
                <div className="p-1 rounded-full bg-blue-500/20 text-blue-400 shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
              )}
              <span className="text-sm font-medium text-slate-200 dark:text-slate-200">
                {notification.message}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. APPLICATION WORKSPACE PANELS */}
        <main className="min-h-[480px]">

          {/* SETUP SCREEN */}
          {!activeSession && !isGenerating && (
            <motion.section
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Optional Active Recovery Action */}
              {hasSavedSession && (
                <div className="glass border-emerald-500/30 bg-emerald-500/5 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg animate-pulse">
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-200 dark:text-slate-100">
                        Unfinished Session Detected
                      </h3>
                      <p className="text-xs text-slate-400">
                        Pick up directly where you left off. Questions and time states have been preserved.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={resumeSavedQuiz}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Resume Session
                  </button>
                </div>
              )}

              {/* Main Quiz Configuration Form */}
              <div className="glass rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl border border-slate-800/10">
                <div className="space-y-2 text-center max-w-xl mx-auto">
                  <h2 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-white dark:text-slate-900">
                    Karat Poly Technic College Smart Quiz Generator
                  </h2>
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    Input a custom topic to generate dynamic trivia using generative AI models, or choose from our pre-registered categories instantly.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Parameter Column */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                        Custom AI Topic (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. React Hooks, Ancient Egypt, Space exploration"
                        value={topicInput}
                        onChange={(e) => setTopicInput(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-900/60 dark:bg-white border border-slate-800/80 dark:border-slate-300 text-slate-100 dark:text-slate-950 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                        Choose Category Vault
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`p-3 rounded-xl text-left border flex items-center gap-2 transition-all cursor-pointer ${
                              selectedCategory === cat.id
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 border-transparent text-white shadow-md"
                                : "bg-slate-900/40 dark:bg-slate-200 dark:text-slate-900 dark:border-slate-300 hover:bg-slate-800 hover:border-slate-700 text-slate-300 border-slate-800/80"
                            }`}
                          >
                            {getCategoryIcon(cat.id)}
                            <span className="text-xs font-medium truncate">{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Parameter Column */}
                  <div className="space-y-4 flex flex-col justify-between">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                        Difficulty Grading
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["Easy", "Medium", "Hard"] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setDifficultyLevel(level)}
                            className={`py-3 rounded-xl font-semibold text-xs border transition-all cursor-pointer ${
                              difficultyLevel === level
                                ? "bg-blue-600 border-transparent text-white shadow-md shadow-blue-500/10"
                                : "bg-blue-900/10 dark:bg-blue-100/20 dark:text-slate-900 dark:border-blue-200/20 hover:bg-blue-800/20 text-slate-300"
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mt-2 mb-1 flex items-center justify-between">
                        <span>Number of Questions</span>
                        <span className="text-blue-400 font-bold">{numberOfQuestions} Questions</span>
                      </label>
                      <input
                        type="range"
                        min="2"
                        max="20"
                        step="1"
                        value={numberOfQuestions}
                        onChange={(e) => setNumberOfQuestions(Number(e.target.value))}
                        className="w-full h-2 rounded-lg cursor-pointer bg-slate-800 transition-all"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                        <span>2 Questions</span>
                        <span>10 (Recommended)</span>
                        <span>20 Max</span>
                      </div>
                    </div>

                    <button
                      id="generate-quiz-btn"
                      onClick={handleStartGeneration}
                      className="w-full mt-4 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl hover:shadow-blue-500/10 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-5 h-5" />
                      Generate Smarter Quiz
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* GENERATION / LOADING STATE */}
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-3xl p-12 text-center space-y-6 flex flex-col items-center justify-center shadow-xl border border-slate-800/10"
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin" />
                <Sparkles className="w-8 h-8 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white font-display">
                  Polling Neural Subsystem
                </h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Vibrating parameters with Gemini 3.5. Formatting questions, injecting distractors, and finalizing adaptive metadata hooks...
                </p>
              </div>
            </motion.div>
          )}

          {/* ACTIVE PLAYING BOX */}
          {activeSession && !activeSession.isCompleted && (
            <motion.section
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Question Navigation Header HUD */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/40 dark:bg-slate-200 border border-slate-800/80 dark:border-slate-300 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
                    {getCategoryIcon(activeSession.config.category)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 dark:text-slate-900 truncate max-w-[240px]">
                      {activeSession.config.title}
                    </h4>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Difficulty: {activeSession.config.difficulty}
                    </span>
                  </div>
                </div>

                {/* Question tracker dot bank */}
                <div className="flex items-center gap-1.5 self-center">
                  {activeSession.questions.map((q, idx) => {
                    const isCurrent = currentIdx === idx;
                    const isAnswered = currentAnswers[q.id] !== undefined;
                    return (
                      <button
                        key={q.id || idx}
                        onClick={() => handleQuestionIndexChange(idx)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold font-mono transition-all flex items-center justify-center cursor-pointer ${
                          isCurrent
                            ? "bg-blue-600 text-white ring-2 ring-blue-500/40"
                            : isAnswered
                            ? "bg-emerald-500/25 text-emerald-400 border border-emerald-500/40"
                            : "bg-slate-800 dark:bg-slate-300 text-slate-400 dark:text-slate-700 hover:bg-slate-700"
                        }`}
                        title={`Go to question ${idx + 1}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Question Card Sandbox */}
              <div className="glass rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative border border-slate-800/10">
                {/* Visual state tracking: Question Timer block */}
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                    Question {currentIdx + 1} of {activeSession.questions.length}
                  </span>
                  
                  {/* Timer meter */}
                  <div className="flex items-center gap-2">
                    <Timer className={`w-4 h-4 ${secondsLeft < 8 ? "text-rose-500 animate-pulse" : "text-blue-400"}`} />
                    <span className={`text-sm font-mono font-bold ${secondsLeft < 8 ? "text-rose-500 scale-105" : "text-slate-300"} transition-all`}>
                      {secondsLeft}s left
                    </span>
                  </div>
                </div>

                {/* Progress bar line */}
                <div className="w-full bg-slate-800 dark:bg-slate-300 h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full transition-all duration-300"
                    style={{ width: `${((currentIdx + 1) / activeSession.questions.length) * 100}%` }}
                  />
                </div>

                <div className="space-y-6">
                  {/* Active Question Title text */}
                  <h3 className="text-lg md:text-xl font-medium text-slate-100 dark:text-slate-900 leading-relaxed font-display">
                    {activeSession.questions[currentIdx]?.text}
                  </h3>

                  {/* Render Interface based on Question Type */}
                  <div className="mt-4">
                    {/* TYPE: MULTIPLE CHOICE */}
                    {activeSession.questions[currentIdx]?.type === "mcq" && (
                      <div className="grid grid-cols-1 gap-3">
                        {activeSession.questions[currentIdx]?.options.map((option, oIdx) => {
                          const activeQ = activeSession.questions[currentIdx];
                          const isSelected = currentAnswers[activeQ.id] === option;
                          return (
                            <button
                              key={oIdx}
                              onClick={() => {
                                setCurrentAnswers({
                                  ...currentAnswers,
                                  [activeQ.id]: option
                                });
                                triggerNotification("Option recorded!", "success");
                              }}
                              className={`w-full p-4 rounded-xl border text-left text-sm transition-all flex items-center justify-between cursor-pointer ${
                                isSelected
                                  ? "bg-blue-600/20 border-blue-500 text-blue-300 font-semibold"
                                  : "bg-slate-900/40 dark:bg-slate-200 dark:text-slate-900 hover:bg-slate-800 hover:border-slate-700 text-slate-300 border-slate-800/80 dark:border-slate-300"
                              }`}
                            >
                              <span>{option}</span>
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected ? "border-blue-400 bg-blue-500 text-white" : "border-slate-600"
                              }`}>
                                {isSelected && <Check className="w-2.5 h-2.5" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* TYPE: TRUE / FALSE */}
                    {activeSession.questions[currentIdx]?.type === "boolean" && (
                      <div className="grid grid-cols-2 gap-4">
                        {["True", "False"].map((option) => {
                          const activeQ = activeSession.questions[currentIdx];
                          const isSelected = currentAnswers[activeQ.id] === option;
                          return (
                            <button
                              key={option}
                              onClick={() => {
                                setCurrentAnswers({
                                  ...currentAnswers,
                                  [activeQ.id]: option
                                });
                                triggerNotification(`Selected ${option}`, "success");
                              }}
                              className={`p-6 rounded-2xl border text-center font-bold font-display tracking-wide transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-indigo-600/25 border-indigo-500 text-indigo-300"
                                  : "bg-slate-900/40 dark:bg-slate-200 dark:text-slate-900 hover:bg-slate-800 hover:border-slate-700 text-slate-400 border-slate-800/80 dark:border-slate-300"
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* TYPE: FILL IN THE BLANK */}
                    {activeSession.questions[currentIdx]?.type === "blank" && (
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="Type your answer here..."
                          value={currentAnswers[activeSession.questions[currentIdx].id] || ""}
                          onChange={(e) => {
                            setCurrentAnswers({
                              ...currentAnswers,
                              [activeSession.questions[currentIdx].id]: e.target.value
                            });
                          }}
                          className="w-full px-5 py-4 rounded-xl bg-slate-900/60 dark:bg-slate-200 dark:text-slate-900 border border-slate-800/80 dark:border-slate-300 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono"
                        />
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          Note: Blank responses are normalized for white spaces and case, but correct spelling is required.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Play Sandbox HUD controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={saveProgressToLocalStorage}
                      className="px-4 py-2.5 rounded-xl border border-slate-800/80 dark:border-slate-300 hover:bg-slate-800 dark:hover:bg-slate-300 text-slate-300 dark:text-slate-900 text-xs font-semibold tracking-wide transition-all hover:text-white flex items-center justify-center gap-2 cursor-pointer"
                      title="Save state locally to continue later"
                    >
                      <Save className="w-4 h-4 text-blue-400" />
                      Save Draft
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleQuestionIndexChange(Math.max(0, currentIdx - 1))}
                      disabled={currentIdx === 0}
                      className="px-4 py-2.5 rounded-xl border border-slate-800/80 dark:border-slate-300 hover:bg-slate-800 dark:hover:bg-slate-300 text-slate-350 dark:text-slate-900 text-xs font-semibold disabled:opacity-40 disabled:hover:bg-transparent transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Prev
                    </button>

                    {currentIdx < activeSession.questions.length - 1 ? (
                      <button
                        onClick={() => handleQuestionIndexChange(currentIdx + 1)}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 dark:bg-indigo-600 dark:text-white text-slate-200 text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        Skip/Next
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        id="submit-quiz-btn"
                        onClick={handleSubmitQuiz}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md items-center gap-1.5 cursor-pointer inline-flex"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Finish Quiz
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* RESULTS DASHBOARD & REPORT CARD */}
          {activeSession && activeSession.isCompleted && (
            <motion.section
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="glass rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative border border-slate-800/10 dark:border-slate-300">
                
                {/* Visual diploma seal */}
                <div className="text-center space-y-2 border-b border-white/5 dark:border-slate-200 pb-6 print:pb-4">
                  <h2 className="text-3xl font-bold font-display tracking-tight text-white dark:text-slate-900">
                    Sovereign Performance Certificate
                  </h2>
                  <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
                    {activeSession.config.title} • {activeSession.questions.length} Question Criteria Evaluated
                  </p>
                </div>

                {/* Score indicators grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900/60 dark:bg-slate-200 text-center space-y-1 border border-slate-800/80 dark:border-slate-300">
                    <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Correct</span>
                    <h3 className="text-2xl font-bold text-emerald-400 font-display">{results.correctAnswers}</h3>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/60 dark:bg-slate-200 text-center space-y-1 border border-slate-800/80 dark:border-slate-300">
                    <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Incorrect</span>
                    <h3 className="text-2xl font-bold text-rose-450 text-rose-400 font-display">{results.wrongAnswers}</h3>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/60 dark:bg-slate-200 text-center space-y-1 border border-slate-800/80 dark:border-slate-300">
                    <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Efficiency</span>
                    <h3 className="text-2xl font-bold text-indigo-400 font-display">{results.scorePercentage}%</h3>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/60 dark:bg-slate-200 text-center space-y-1 border border-slate-800/80 dark:border-slate-300">
                    <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Status</span>
                    <h3 className={`text-xl font-bold font-display ${results.isPassed ? "text-emerald-400" : "text-rose-400"}`}>
                      {results.isPassed ? "PASSED" : "FAILED"}
                    </h3>
                  </div>
                </div>

                {/* Canvas API Score Dial chart row */}
                <div className="grid grid-cols-1 md:grid-cols-1 gap-6 items-center justify-center p-4 bg-slate-950/20 dark:bg-slate-100 rounded-2xl border border-slate-900">
                  <div className="w-full">
                    <ResultChart
                      scorePercentage={results.scorePercentage}
                      correctCount={results.correctAnswers}
                      totalCount={results.totalQuestions}
                      isLightMode={isLightMode}
                      categoryAnalysis={results.categoryAnalysis}
                      difficultyAnalysis={results.difficultyAnalysis}
                    />
                  </div>
                </div>

                {/* Educational Review and Actions Section */}
                <div className="no-print pt-6 border-t border-white/5 dark:border-slate-250 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowActiveReview(!showActiveReview)}
                      className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 dark:bg-slate-200 dark:hover:bg-slate-300 text-slate-200 dark:text-slate-900 text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-blue-400" />
                      {showActiveReview ? "Hide Ledger Review" : "Detail Ledger Review"}
                    </button>

                    <button
                      onClick={() => window.print()}
                      className="px-5 py-3 rounded-xl border border-slate-800 hover:bg-slate-800 dark:bg-slate-200 dark:hover:bg-slate-300 dark:text-slate-900 text-slate-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Download className="w-4 h-4 text-yellow-400" />
                      Print Certificate
                    </button>
                  </div>

                  <button
                    onClick={handleResetQuiz}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset Quiz Suite
                  </button>
                </div>

                {/* Embed the review panel conditional */}
                {showActiveReview && (
                  <ReviewSection
                    questions={activeSession.questions}
                    userAnswers={currentAnswers}
                  />
                )}
              </div>
            </motion.section>
          )}

        </main>

        {/* 4. FOOTER CREDITS */}
        <footer className="no-print text-center text-[11px] text-slate-500 py-6 font-mono">
          <p>© 2026 Karat Poly Technic College Smart Quiz Generator. Crafted on Gemini and React frameworks.</p>
        </footer>

      </div>
    </div>
  );
}
