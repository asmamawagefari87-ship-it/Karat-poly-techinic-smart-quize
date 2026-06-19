import { Question } from "../types";
import { Check, X, AlertCircle, HelpCircle } from "lucide-react";

interface ReviewSectionProps {
  questions: Question[];
  userAnswers: { [questionId: string]: string };
}

export default function ReviewSection({ questions, userAnswers }: ReviewSectionProps) {
  return (
    <div className="space-y-6 mt-8">
      <div className="flex items-center gap-2 border-b border-white/10 dark:border-white/10 pb-4">
        <HelpCircle className="w-5 h-5 text-blue-400" />
        <h3 className="text-xl font-bold font-display text-white dark:text-white">
          Detailed Question Ledger Review
        </h3>
      </div>

      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {questions.map((q, idx) => {
          const userAnswer = (userAnswers[q.id] || "").trim();
          const correctAnswer = (q.answer || "").trim();
          const isCorrect =
            q.type === "blank"
              ? userAnswer.toLowerCase() === correctAnswer.toLowerCase()
              : userAnswer === correctAnswer;

          return (
            <div
              key={q.id || idx}
              className={`p-5 rounded-xl border transition-all ${
                isCorrect
                  ? "bg-emerald-500/10 border-emerald-500/20"
                  : "bg-rose-500/10 border-rose-500/20"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider px-2 py-1 rounded bg-slate-800 text-slate-300">
                    Question {idx + 1} • {q.type.toUpperCase()}
                  </span>
                  <h4 className="mt-2 text-md font-medium text-slate-100 dark:text-slate-100 leading-relaxed">
                    {q.text}
                  </h4>
                </div>
                <div>
                  {isCorrect ? (
                    <div className="p-2 rounded-full bg-emerald-500/20 text-emerald-400">
                      <Check className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="p-2 rounded-full bg-rose-500/20 text-rose-400">
                      <X className="w-5 h-5" />
                    </div>
                  )}
                </div>
              </div>

              {/* Options Breakdown for Multiple Choice/True/False */}
              {q.options && q.options.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((option, oIdx) => {
                    const isOptionSelected = userAnswer === option;
                    const isOptionCorrect = correctAnswer === option;
                    let optClass = "bg-slate-900/40 text-slate-300 border border-slate-700/50";
                    if (isOptionCorrect) {
                      optClass = "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-medium";
                    } else if (isOptionSelected) {
                      optClass = "bg-rose-500/20 text-rose-300 border border-rose-500/40 font-medium";
                    }

                    return (
                      <div
                        key={oIdx}
                        className={`px-3 py-2 rounded text-sm flex items-center justify-between ${optClass}`}
                      >
                        <span>{option}</span>
                        {isOptionCorrect && <Check className="w-4 h-4 text-emerald-400" />}
                        {isOptionSelected && !isOptionCorrect && <X className="w-4 h-4 text-rose-400" />}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* User answer comparison info for Fill in the Blank */}
              {q.type === "blank" && (
                <div className="mt-3 text-sm space-y-1">
                  <div className="flex items-center gap-1 text-slate-300">
                    <span className="font-semibold">Your Answer:</span>
                    <span className={isCorrect ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                      {userAnswer || "(Unanswered)"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-300">
                    <span className="font-semibold">Acceptable Correct Answer:</span>
                    <span className="text-emerald-400 font-bold">{correctAnswer}</span>
                  </div>
                </div>
              )}

              {/* Educational Explanation Box */}
              {q.explanation && (
                <div className="mt-4 p-3 bg-slate-950/40 rounded-lg border border-slate-800 flex items-start gap-2 text-xs text-slate-400">
                  <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-300">Explanation: </span>
                    {q.explanation}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
