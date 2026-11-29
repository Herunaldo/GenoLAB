import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/learningContent';

interface QuizViewProps {
  bestScore: number | null;
  onCompleteQuiz: (scorePercent: number) => void;
  onOpenDatabase: () => void;
}

export function QuizView({
  bestScore,
  onCompleteQuiz,
  onOpenDatabase,
}: QuizViewProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const userChoice = selectedAnswers[currentQuestion.id];
  const isChecked = checkedQuestions[currentQuestion.id] === true;
  const isCorrect = userChoice === currentQuestion.correctIndex;

  const answeredCount = Object.keys(checkedQuestions).length;
  const correctCount = QUIZ_QUESTIONS.reduce((acc, q) => {
    if (checkedQuestions[q.id] && selectedAnswers[q.id] === q.correctIndex) {
      return acc + 1;
    }
    return acc;
  }, 0);

  const handleSelectOption = (optionIndex: number) => {
    if (isChecked) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleCheckAnswer = () => {
    if (userChoice === undefined) return;
    const nextChecked = { ...checkedQuestions, [currentQuestion.id]: true };
    setCheckedQuestions(nextChecked);

    if (Object.keys(nextChecked).length === QUIZ_QUESTIONS.length) {
      const finalCorrect = QUIZ_QUESTIONS.reduce((acc, q) => {
        if (nextChecked[q.id] && selectedAnswers[q.id] === q.correctIndex) {
          return acc + 1;
        }
        return acc;
      }, 0);
      onCompleteQuiz(Math.round((finalCorrect / QUIZ_QUESTIONS.length) * 100));
    }
  };

  const handleFinishNow = () => {
    const scorePercent = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
    onCompleteQuiz(scorePercent);
    setShowSummary(true);
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setCheckedQuestions({});
    setCurrentIdx(0);
    setShowSummary(false);
  };

  if (showSummary) {
    const scorePercent = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
    const masteryLabel =
      scorePercent >= 85
        ? 'Sangat Kompeten'
        : scorePercent >= 70
        ? 'Tuntas (Kompeten)'
        : 'Perlu Penguatan Konsep';

    return (
      <main className="mx-auto max-w-[1000px] px-6 py-10">
        <div className="rounded-2xl border border-[#1E293B] bg-[#0B0E17] p-8">
          <p className="text-xs font-medium text-cyan-400">Rekap Hasil Evaluasi Kompetensi</p>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#1E293B] pb-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-slate-100">
                Skor Akhir: <span className="font-mono text-cyan-400 tabular-nums">{scorePercent}%</span>
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                {correctCount} dari {QUIZ_QUESTIONS.length} soal dijawab benar · Predikat:{' '}
                <span className="font-semibold text-emerald-400">{masteryLabel}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenDatabase}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                <span>Simpan Nilai ke Google Sheets</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Ulangi Kuis Evaluasi</span>
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const userAns = selectedAnswers[q.id];
              const ok = checkedQuestions[q.id] && userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#111827] p-4"
                >
                  <div>
                    <p className="font-mono text-xs text-slate-400">
                      Soal {idx + 1} · {q.topic} · {q.difficulty}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-100">{q.question}</p>
                    <p className="mt-1.5 text-xs text-slate-300">
                      Kunci: <span className="text-emerald-400">{q.options[q.correctIndex]}</span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-xs font-semibold ${
                      ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {ok ? 'Benar' : 'Keliru'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8 lg:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Modul 04 · Evaluasi Pemahaman & HOTS STEM
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-100">
            Kuis Evaluasi Pewarisan Sifat Kelas 9 SMP
          </h1>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs text-slate-300 tabular-nums">
          <span>
            Diperiksa: {answeredCount}/{QUIZ_QUESTIONS.length}
          </span>
          {bestScore !== null && (
            <span className="text-cyan-400">Skor Terbaik: {bestScore}%</span>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Question Navigator Sidebar */}
        <aside className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-5 lg:col-span-4">
          <h2 className="text-xs font-semibold text-slate-300">Navigasi Nomor Soal</h2>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const checked = checkedQuestions[q.id];
              const ok = checked && selectedAnswers[q.id] === q.correctIndex;
              const active = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`rounded-lg border py-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400'
                      : checked
                      ? ok
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                      : 'border-[#1E293B] bg-[#111827] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-6 border-t border-[#1E293B] pt-4 text-xs text-slate-400 space-y-1.5">
            <p>Total benar sementara: <span className="font-mono text-emerald-400 tabular-nums">{correctCount}</span></p>
            <p>Pilih jawaban lalu tekan &ldquo;Periksa Jawaban&rdquo; untuk membaca pembahasan ilmiahnya.</p>
          </div>

          <button
            type="button"
            onClick={handleFinishNow}
            className="mt-5 w-full rounded-lg border border-[#1E293B] bg-[#111827] py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-500 hover:text-cyan-300"
          >
            Lihat Rapor Skor Akhir
          </button>
        </aside>

        {/* Active Question Card */}
        <section className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                Soal {currentIdx + 1} dari {QUIZ_QUESTIONS.length} · {currentQuestion.topic} ·{' '}
                {currentQuestion.difficulty}
              </span>
            </div>

            <h2 className="mt-4 font-display text-lg font-semibold leading-relaxed text-slate-100">
              {currentQuestion.question}
            </h2>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt, oIdx) => {
                const isSelected = userChoice === oIdx;
                const isRightOption = oIdx === currentQuestion.correctIndex;

                let style =
                  'border-[#1E293B] bg-[#111827] text-slate-200 hover:border-slate-500';
                if (isChecked) {
                  if (isRightOption) {
                    style = 'border-emerald-500 bg-emerald-500/15 text-emerald-200';
                  } else if (isSelected && !isRightOption) {
                    style = 'border-rose-500 bg-rose-500/15 text-rose-200';
                  } else {
                    style = 'border-[#1E293B] bg-[#111827]/50 text-slate-400';
                  }
                } else if (isSelected) {
                  style = 'border-cyan-500 bg-cyan-500/15 text-cyan-200';
                }

                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={isChecked}
                    onClick={() => handleSelectOption(oIdx)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors ${style}`}
                  >
                    <span className="font-mono text-xs font-bold opacity-80">
                      {String.fromCharCode(65 + oIdx)}.
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Explanation Box after Check */}
            {isChecked && (
              <div
                className={`mt-6 rounded-xl border p-4 ${
                  isCorrect
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-300">Jawaban Tepat</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-300">
                        Belum Tepat · Jawaban Benar:{' '}
                        {String.fromCharCode(65 + currentQuestion.correctIndex)}
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] pt-5">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 disabled:opacity-40 hover:border-slate-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex items-center gap-3">
              {!isChecked ? (
                <button
                  type="button"
                  disabled={userChoice === undefined}
                  onClick={handleCheckAnswer}
                  className="rounded-lg bg-cyan-500 px-5 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40 hover:bg-cyan-400"
                >
                  Periksa Jawaban
                </button>
              ) : currentIdx < QUIZ_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  <span>Soal Berikutnya</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishNow}
                  className="rounded-lg bg-emerald-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Selesai & Lihat Skor
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
