'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PastelConfetti } from '@/components/quiz/PastelConfetti';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { TeaCupDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
  type PastelTone,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { PublicQuizQuestion } from '@/lib/supabase/quizQueries';
import type { QuizSubmitResponse } from '@/app/api/quiz/submit/route';

interface QuizInteractiveViewProps {
  questions: PublicQuizQuestion[];
  loadError: string | null;
}

function getResultTier(
  percentage: number,
  lang: 'en' | 'id'
): {
  title: string;
  subtitle: string;
  stampLabel: string;
  cardTone: PastelTone;
  badgeTone: string;
} {
  if (percentage === 100) {
    return {
      title:
        lang === 'id'
          ? 'Sahabat Sejati Oniel!'
          : "Oniel's Ultimate Bestie!",
      subtitle:
        lang === 'id'
          ? 'Skor sempurna! Kamu benar-benar membaca setiap lembar diary Oniel dengan penuh perhatian.'
          : 'A perfect score! You truly know every little corner of Oniel’s diary by heart.',
      stampLabel: lang === 'id' ? 'Stempel Emas · 100%' : 'Gold Seal · 100%',
      cardTone: 'sage',
      badgeTone: 'bg-soft-white text-dark-text border border-dusty-rose/40',
    };
  }
  if (percentage >= 75) {
    return {
      title:
        lang === 'id'
          ? 'Kenal Banget Sama Oniel!'
          : 'Certified Oniel Expert!',
      subtitle:
        lang === 'id'
          ? 'Hebat! Kamu sangat peka dengan kebiasaan kecil dan hal-hal favorit Oniel.'
          : 'Impressive! You pay sweet attention to Oniel’s favorite things and quiet habits.',
      stampLabel: lang === 'id' ? 'Pembaca Bintang' : 'Star Reader',
      cardTone: 'lavender',
      badgeTone: 'bg-soft-white text-dark-text border border-dusty-rose/40',
    };
  }
  if (percentage >= 45) {
    return {
      title:
        lang === 'id'
          ? 'Pembaca Diary yang Hangat'
          : 'Cozy Diary Reader',
      subtitle:
        lang === 'id'
          ? 'Awal yang manis! Masih ada beberapa halaman rahasia di diary yang bisa kamu jelajahi lagi.'
          : 'A lovely start! There are still a few cozy pages waiting for you to explore.',
      stampLabel: lang === 'id' ? 'Teman Hangat' : 'Warm Friend',
      cardTone: 'cream',
      badgeTone: 'bg-soft-white text-dark-text border border-line-soft',
    };
  }
  return {
    title:
      lang === 'id'
        ? 'Baru Mulai Kenal Oniel'
        : 'Just Getting to Know Oniel',
    subtitle:
      lang === 'id'
        ? 'Tidak apa-apa! Coba baca About Me dan Fun Facts lalu ulangi kuisnya kapan saja.'
        : 'No worries at all! Peek at About Me and Fun Facts, then come back for another try.',
    stampLabel: lang === 'id' ? 'Halaman Baru' : 'Fresh Page',
    cardTone: 'blush',
    badgeTone: 'bg-soft-white text-dark-text border border-line-soft',
  };
}

export function QuizInteractiveView({
  questions,
  loadError,
}: QuizInteractiveViewProps) {
  const { language } = useLanguage();
  const isId = language === 'id';

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);

  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) =>
    Boolean(selectedAnswers[q.id])
  ).length;
  const currentQuestion = questions[currentIndex];
  const progressPercent =
    totalQuestions > 0
      ? Math.round(((currentIndex + 1) / totalQuestions) * 100)
      : 0;

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSubmitError(null);
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleSubmitQuiz = async () => {
    const firstUnansweredIndex = questions.findIndex(
      (q) => !selectedAnswers[q.id]
    );
    if (firstUnansweredIndex !== -1) {
      setCurrentIndex(firstUnansweredIndex);
      setSubmitError(
        isId
          ? `Masih ada pertanyaan nomor ${firstUnansweredIndex + 1} yang belum dijawab.`
          : `Please answer question #${firstUnansweredIndex + 1} before submitting.`
      );
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: selectedAnswers }),
      });

      const data = (await response.json()) as QuizSubmitResponse & {
        error?: string;
      };

      if (!response.ok || typeof data.score !== 'number') {
        setSubmitError(
          data.error ??
            (isId
              ? 'Gagal menilai kuis. Silakan coba lagi.'
              : 'Failed to grade your quiz. Please try again.')
        );
        return;
      }

      setCopiedResult(false);
      setResult(data);
    } catch {
      setSubmitError(
        isId
          ? 'Terjadi kesalahan jaringan saat mengirim jawaban.'
          : 'Network error while submitting your answers.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetQuiz = () => {
    setResult(null);
    setSelectedAnswers({});
    setCurrentIndex(0);
    setSubmitError(null);
    setCopiedResult(false);
  };

  const handleCopyResult = async () => {
    if (!result) return;
    const tier = getResultTier(result.percentage, language);
    const shareText = isId
      ? `✨ Hasil Kuis Oniel's Diary ✨\n🏆 ${tier.title}\n📊 Skor: ${result.score}/${result.total} (${result.percentage}% Benar)\n📖 "${tier.subtitle}"`
      : `✨ Oniel's Diary Quiz Result ✨\n🏆 ${tier.title}\n📊 Score: ${result.score}/${result.total} (${result.percentage}% Correct)\n📖 "${tier.subtitle}"`;

    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 2400);
    } catch {
      setSubmitError(
        isId
          ? 'Browser tidak mengizinkan salin otomatis.'
          : 'Clipboard copy is not available in this browser.'
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={
          isId
            ? 'Bab 10 • Kuis Mini Interaktif'
            : 'Chapter 10 • Interactive Mini Quiz'
        }
        title={
          isId
            ? 'Seberapa Kenal Kamu dengan Oniel?'
            : 'How Well Do You Know Oniel?'
        }
        subtitle={
          isId
            ? 'Jawab beberapa pertanyaan singkat tentang kebiasaan kecil, favorit, dan cerita di balik diary ini.'
            : 'Answer a cozy set of questions about Oniel’s little habits, favorites, and diary stories.'
        }
        backHref="/"
        backLabel={isId ? 'Kembali ke Beranda' : 'Back to Home'}
        tapeTone="lavender"
      />

      {loadError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-line-soft bg-blush p-5 text-sm text-dark-text paper-shadow"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-dusty-rose" />
          <div>
            <p className="font-semibold">
              {isId ? 'Kuis belum dapat dimuat' : 'Unable to load quiz'}
            </p>
            <p className="mt-1 text-warm-brown">{loadError}</p>
          </div>
        </div>
      ) : totalQuestions === 0 ? (
        <StickyNoteCard
          tone="lavender"
          stitched
          className="py-10 text-center"
        >
          <div className="mx-auto mb-3 flex justify-center">
            <TeaCupDoodle />
          </div>
          <div className="mx-auto mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-soft bg-soft-white text-dark-text">
            <HelpCircle className="h-4 w-4 text-dusty-rose" />
          </div>
          <h2 className="font-display text-xl font-bold text-dark-text">
            {isId
              ? 'Belum ada soal kuis yang dipublikasikan'
              : 'No quiz questions published yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-warm-brown">
            {isId
              ? 'Oniel masih merangkai pertanyaan lucu untuk kuis ini. Kunjungi halaman lain dulu ya!'
              : 'Oniel is still writing fun questions for this quiz. Feel free to explore the other diary pages first!'}
          </p>
          <Link
            href="/about"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-dusty-rose px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all duration-150"
          >
            <span>{isId ? 'Baca Tentang Oniel' : 'Read About Oniel'}</span>
          </Link>
        </StickyNoteCard>
      ) : result ? (
        /* TAMPILAN HASIL AKHIR BERGAYA KARTU SERTIFIKAT SCRAPBOOK */
        <div className="space-y-8">
          <PastelConfetti active={result.percentage >= 70} />

          <ScrollReveal>
            {(() => {
              const tier = getResultTier(result.percentage, language);
              return (
                <StickyNoteCard
                  tone={tier.cardTone}
                  stitched
                  clip="paperclip"
                  className="scrapbook-fade-in text-center sm:p-8"
                >
                  <div className="flex justify-center -mt-9 mb-3">
                    <WashiTape tone="cream" className="-rotate-1" />
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <ScrapbookSticker
                      icon="star"
                      tone="cream"
                      label={tier.stampLabel}
                    />
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold ${tier.badgeTone}`}
                    >
                      <Award className="h-4 w-4 text-dusty-rose" />
                      <span>{tier.title}</span>
                    </span>
                  </div>

                  <div className="mx-auto mt-5 flex max-w-xs flex-col items-center rounded-2xl border border-line-soft bg-soft-white/95 px-6 py-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-warm-brown">
                      {isId ? 'Kartu Skor Oniel’s Diary' : "Oniel's Diary Score Card"}
                    </p>
                    <p className="mt-2 font-display text-4xl font-bold text-dark-text sm:text-5xl">
                      {result.score} / {result.total}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-dusty-rose">
                      {result.percentage}% {isId ? 'Benar' : 'Correct'}
                    </p>
                  </div>

                  <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-dark-text/90 sm:text-base">
                    {tier.subtitle}
                  </p>

                  {submitError ? (
                    <p role="alert" className="mt-3 text-xs font-medium text-dusty-rose">
                      {submitError}
                    </p>
                  ) : null}

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyResult}
                      className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text shadow-xs hover:bg-cream active:scale-[0.97] transition-all duration-150 cursor-pointer"
                    >
                      {copiedResult ? (
                        <Check className="h-4 w-4 text-dusty-rose" />
                      ) : (
                        <Copy className="h-4 w-4 text-warm-brown" />
                      )}
                      <span>
                        {copiedResult
                          ? isId
                            ? 'Hasil Tersalin!'
                            : 'Result Copied!'
                          : isId
                            ? 'Salin Hasil Kuis'
                            : 'Copy Result'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-dusty-rose px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-150 motion-reduce:transform-none cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>{isId ? 'Ulangi Kuis' : 'Try Quiz Again'}</span>
                    </button>

                    <Link
                      href="/letters"
                      className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/60 active:scale-[0.97] transition-all duration-150"
                    >
                      <Sparkles className="h-4 w-4 text-dusty-rose" />
                      <span>
                        {isId
                          ? 'Tulis Surat untuk Oniel'
                          : 'Write a Letter to Oniel'}
                      </span>
                    </Link>
                  </div>
                </StickyNoteCard>
              );
            })()}
          </ScrollReveal>

          {/* Review Jawaban & Penjelasan */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-dark-text">
              {isId ? 'Ulasan Jawaban' : 'Answer Review'}
            </h2>

            {questions.map((question, idx) => {
              const review = result.results.find(
                (r) => r.questionId === question.id
              );
              const selectedOpt = question.options.find(
                (o) => o.id === review?.selectedOptionId
              );
              const correctOpt = question.options.find(
                (o) => o.id === review?.correctOptionId
              );
              const explanation = isId
                ? review?.explanationId || review?.explanationEn
                : review?.explanationEn || review?.explanationId;

              return (
                <ScrollReveal key={question.id} delayMs={Math.min(idx * 45, 220)}>
                  <article className="rounded-3xl border border-line-soft bg-soft-white p-5 sm:p-6 paper-shadow">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-warm-brown">
                          {isId
                            ? `Pertanyaan ${idx + 1}`
                            : `Question ${idx + 1}`}
                        </span>
                        <h3 className="font-display text-base font-bold text-dark-text sm:text-lg">
                          {isId ? question.questionId : question.questionEn}
                        </h3>
                      </div>

                      {review?.isCorrect ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sage px-2.5 py-1 text-xs font-semibold text-dark-text">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{isId ? 'Benar' : 'Correct'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-blush px-2.5 py-1 text-xs font-semibold text-dark-text">
                          <XCircle className="h-3.5 w-3.5 text-dusty-rose" />
                          <span>{isId ? 'Kurang Tepat' : 'Missed'}</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-3 space-y-1.5 text-sm">
                      <p className="text-warm-brown">
                        <span className="font-semibold text-dark-text">
                          {isId ? 'Jawabanmu: ' : 'Your answer: '}
                        </span>
                        {selectedOpt
                          ? isId
                            ? selectedOpt.optionId
                            : selectedOpt.optionEn
                          : '-'}
                      </p>

                      {!review?.isCorrect && correctOpt ? (
                        <p className="text-dark-text">
                          <span className="font-semibold">
                            {isId ? 'Jawaban benar: ' : 'Correct answer: '}
                          </span>
                          {isId ? correctOpt.optionId : correctOpt.optionEn}
                        </p>
                      ) : null}
                    </div>

                    {explanation ? (
                      <div className="mt-3 rounded-2xl border border-line-soft bg-cream/60 p-3.5 text-xs leading-relaxed text-dark-text sm:text-sm">
                        {explanation}
                      </div>
                    ) : null}
                  </article>
                </ScrollReveal>
              );
            })}
          </section>
        </div>
      ) : (
        /* TAMPILAN MENGERJAKAN KUIS */
        <div className="space-y-6">
          {/* Progress Indicator */}
          <div className="rounded-3xl border border-line-soft bg-soft-white p-5 paper-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-warm-brown">
              <span>
                {isId
                  ? `Pertanyaan ${currentIndex + 1} dari ${totalQuestions}`
                  : `Question ${currentIndex + 1} of ${totalQuestions}`}
              </span>
              <span>
                {isId
                  ? `${answeredCount}/${totalQuestions} terjawab`
                  : `${answeredCount}/${totalQuestions} answered`}
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={isId ? 'Progres kuis' : 'Quiz progress'}
              className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-blush/60"
            >
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-dusty-rose transition-all duration-300 motion-reduce:transition-none"
              />
            </div>

            {/* Step pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(selectedAnswers[q.id]);
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSubmitError(null);
                      setCurrentIndex(idx);
                    }}
                    aria-label={
                      isId
                        ? `Ke pertanyaan ${idx + 1}`
                        : `Go to question ${idx + 1}`
                    }
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-semibold transition-all active:scale-[0.95] cursor-pointer ${
                      isCurrent
                        ? 'border-dusty-rose bg-dusty-rose text-white'
                        : isAnswered
                          ? 'border-line-soft bg-sage/80 text-dark-text'
                          : 'border-line-soft bg-white text-warm-brown hover:bg-cream'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-line-soft bg-blush p-4 text-sm text-dark-text"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-dusty-rose" />
              <span>{submitError}</span>
            </div>
          ) : null}

          {/* Kartu Pertanyaan Aktif */}
          {currentQuestion ? (
            <section className="relative rounded-3xl border border-line-soft bg-soft-white p-6 sm:p-8 paper-shadow">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="rounded-xl bg-lavender/70 px-3 py-1 text-xs font-semibold text-dark-text">
                  #{currentIndex + 1}
                </span>
                <WashiTape tone="blush" className="rotate-1" />
              </div>

              <h2 className="font-display text-xl font-bold leading-snug text-dark-text sm:text-2xl">
                {isId
                  ? currentQuestion.questionId
                  : currentQuestion.questionEn}
              </h2>

              <div
                role="radiogroup"
                aria-label={
                  isId ? currentQuestion.questionId : currentQuestion.questionEn
                }
                className="mt-6 space-y-3"
              >
                {currentQuestion.options.map((opt, optIdx) => {
                  const isSelected =
                    selectedAnswers[currentQuestion.id] === opt.id;
                  const letter = String.fromCharCode(65 + optIdx);

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() =>
                        handleSelectOption(currentQuestion.id, opt.id)
                      }
                      className={`flex min-h-12 w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left text-sm transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose motion-reduce:transition-none cursor-pointer sm:text-base ${
                        isSelected
                          ? 'border-dusty-rose bg-blush/60 font-semibold text-dark-text shadow-xs'
                          : 'border-line-soft bg-white text-dark-text hover:border-dusty-rose/60 hover:bg-cream/50'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          isSelected
                            ? 'bg-dusty-rose text-white'
                            : 'bg-lavender/60 text-dark-text'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1">
                        {isId ? opt.optionId : opt.optionEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Tombol Navigasi Soal */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
                <button
                  type="button"
                  disabled={currentIndex === 0 || isSubmitting}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line-soft bg-white px-4 py-2 text-sm font-medium text-dark-text transition-all hover:bg-cream active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{isId ? 'Sebelumnya' : 'Previous'}</span>
                </button>

                {currentIndex < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((prev) =>
                        Math.min(totalQuestions - 1, prev + 1)
                      )
                    }
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-lavender px-5 py-2 text-sm font-semibold text-dark-text transition-all hover:bg-blush active:scale-[0.98] cursor-pointer"
                  >
                    <span>{isId ? 'Berikutnya' : 'Next'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmitQuiz}
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-dusty-rose px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    <span>
                      {isSubmitting
                        ? isId
                          ? 'Menilai...'
                          : 'Grading...'
                        : isId
                          ? 'Lihat Skor Saya'
                          : 'See My Score'}
                    </span>
                  </button>
                )}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}