import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import SessionSidebar from '../../components/practice/SessionSidebar';
import QuestionCard from '../../components/practice/QuestionCard';
import ExplanationPanel from '../../components/practice/ExplanationPanel';
import styles from '../../components/practice/practice.module.css';

// ── Helpers ───────────────────────────────────────────────────────────────────

function checkAnswer(question, userAnswer) {
  if (!question || userAnswer === null || userAnswer === undefined) return false;

  const correct = question.correct;

  switch (question.type) {
    case 'multi_correct': {
      const ua = Array.isArray(userAnswer) ? [...userAnswer].sort() : [];
      const ca = Array.isArray(correct) ? [...correct].sort() : [];
      return JSON.stringify(ua) === JSON.stringify(ca);
    }
    case 'sentence_arrangement':
    case 'para_jumble': {
      const ua = Array.isArray(userAnswer) ? userAnswer : [];
      const ca = Array.isArray(correct) ? correct : [];
      return ua.every((item, i) => item === ca[i]);
    }
    case 'fill_blank':
    case 'code_output':
    case 'sql_output':
      return String(userAnswer).trim().toLowerCase() === String(correct).trim().toLowerCase();
    case 'text_answer':
    case 'mail_writing':
    case 'essay_writing':
    case 'report_writing':
    case 'speech_round':
      // Writing types are always "submitted" — no auto-correct
      return null;
    default:
      return userAnswer === correct;
  }
}

// ── Session Summary ───────────────────────────────────────────────────────────

function SessionSummary({ stats, onRetry, onHome }) {
  const router = useRouter();
  const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const grade = pct >= 80 ? '🏆' : pct >= 60 ? '⭐' : pct >= 40 ? '📚' : '💪';

  return (
    <div className={styles.summaryPage}>
      <div className={styles.summaryTitle}>{grade} Session Complete!</div>
      <div className={styles.summarySub}>
        {pct >= 80 ? 'Outstanding performance!' :
         pct >= 60 ? 'Good job, keep practicing!' :
         'Keep going, practice makes perfect!'}
      </div>

      <div className={styles.summaryStats}>
        <div className={styles.summaryStatCard}>
          <div className={styles.summaryStatNum} style={{ color: '#4ecdc4' }}>
            {stats.correct}
          </div>
          <div className={styles.summaryStatLabel}>Correct</div>
        </div>
        <div className={styles.summaryStatCard}>
          <div className={styles.summaryStatNum} style={{ color: '#ff6b6b' }}>
            {stats.wrong}
          </div>
          <div className={styles.summaryStatLabel}>Wrong</div>
        </div>
        <div className={styles.summaryStatCard}>
          <div className={styles.summaryStatNum} style={{ color: '#f5c842' }}>
            {stats.skipped}
          </div>
          <div className={styles.summaryStatLabel}>Skipped</div>
        </div>
        <div className={styles.summaryStatCard}>
          <div className={styles.summaryStatNum} style={{ color: '#a78bfa' }}>
            {stats.total}
          </div>
          <div className={styles.summaryStatLabel}>Total</div>
        </div>
        <div className={styles.summaryStatCard}>
          <div className={styles.summaryStatNum} style={{ color: '#fb923c' }}>
            {pct}%
          </div>
          <div className={styles.summaryStatLabel}>Score</div>
        </div>
        <div className={styles.summaryStatCard}>
          <div className={styles.summaryStatNum} style={{ color: '#60a5fa' }}>
            {stats.bookmarked}
          </div>
          <div className={styles.summaryStatLabel}>Bookmarked</div>
        </div>
      </div>

      <div className={styles.summaryActions}>
        <button className={styles.summaryPrimaryBtn} onClick={onRetry}>
          🔄 Practice Again
        </button>
        <button className={styles.summarySecBtn} onClick={onHome}>
          ← Back to Practice Setup
        </button>
      </div>
    </div>
  );
}

// ── Main Session Page ─────────────────────────────────────────────────────────

function PracticeSession() {
  const router = useRouter();
  const { user } = useAuth();

  // ── Parse query params ──
  const {
    category, exam, subject,
    subTopics: subTopicsParam,
    mode, count,
  } = router.query;

  const topics = subTopicsParam
    ? (subTopicsParam === 'ALL' ? ['All Topics'] : subTopicsParam.split(','))
    : [];

  const questionCount = parseInt(count) || 10;

  // ── State ──
  const [questions,      setQuestions]      = useState([]);
  const [currentIdx,     setCurrentIdx]     = useState(0);
  const [answers,        setAnswers]         = useState({});      // { qId: userAnswer }
  const [isCorrectMap,   setIsCorrectMap]   = useState({});      // { qId: bool|null }
  const [bookmarks,      setBookmarks]      = useState(new Set());
  const [confidence,     setConfidence]     = useState({});      // { qId: 'low'|'mid'|'high' }
  const [sidebarOpen,    setSidebarOpen]    = useState(false);
  const [hintVisible,    setHintVisible]    = useState(false);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [sessionDone,    setSessionDone]    = useState(false);

  // ── Current question ──
  const question    = questions[currentIdx];
  const isAnswered  = question ? answers[question.id] !== undefined : false;
  const isCorrect   = question ? isCorrectMap[question.id] : null;

  // ── Derived stats ──
  const answeredCount = Object.keys(answers).length;
  const correctCount  = Object.values(isCorrectMap).filter(v => v === true).length;
  const skippedCount  = questions.filter(q =>
    answers[q.id] === '__SKIPPED__'
  ).length;

  // ── Per-topic progress ──
  const topicProgress = topics.reduce((acc, topic) => {
    const topicQs = questions.filter(q => q.subTopic === topic || topic === 'All Topics');
    const answered = topicQs.filter(q => answers[q.id] !== undefined).length;
    const correct  = topicQs.filter(q => isCorrectMap[q.id] === true).length;
    acc[topic] = { total: topicQs.length, answered, correct };
    return acc;
  }, {});

  // ── Current topic ──
  const currentTopic = question?.subTopic
    || (topics.length === 1 ? topics[0] : 'All Topics');

  // ── Fetch questions ──
  const fetchQuestions = useCallback(async () => {
    if (!router.isReady || !subject) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        category:  category  || '',
        exam:      exam      || '',
        subject:   subject   || '',
        subTopics: subTopicsParam || 'ALL',
        count:     questionCount,
        mode:      mode || 'topic',
      });
      const res = await fetch(`/api/practice/questions?${params}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!res.ok) throw new Error('Failed to load questions');
      const data = await res.json();
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [router.isReady, category, exam, subject, subTopicsParam, questionCount, mode]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // ── Keyboard shortcuts ──
  useEffect(() => {
    const handler = (e) => {
      if (!question || isAnswered) return;
      if (['a','b','c','d'].includes(e.key.toLowerCase()) && question.options) {
        const idx = e.key.toLowerCase().charCodeAt(0) - 97;
        if (question.options[idx]) handleAnswer(question.options[idx]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [question, isAnswered]);

  // ── Handlers ──
  const handleAnswer = (userAnswer) => {
    if (!question || isAnswered) return;
    const correct = checkAnswer(question, userAnswer);
    setAnswers(p => ({ ...p, [question.id]: userAnswer }));
    setIsCorrectMap(p => ({ ...p, [question.id]: correct }));
    setHintVisible(false);
  };

  const handleSkip = () => {
    if (!question || isAnswered) return;
    setAnswers(p => ({ ...p, [question.id]: '__SKIPPED__' }));
    setIsCorrectMap(p => ({ ...p, [question.id]: null }));
    goNext();
  };

  const goNext = () => {
    setHintVisible(false);
    if (currentIdx >= questions.length - 1) {
      setSessionDone(true);
    } else {
      setCurrentIdx(p => p + 1);
    }
  };

  const goPrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(p => p - 1);
      setHintVisible(false);
    }
  };

  const handleTopicSelect = (topic) => {
    const topicQs = questions.filter(q =>
      q.subTopic === topic || topic === 'All Topics'
    );
    if (topicQs.length > 0) {
      const idx = questions.indexOf(topicQs[0]);
      setCurrentIdx(idx);
    }
  };

  const handleBookmark = () => {
    if (!question) return;
    setBookmarks(p => {
      const next = new Set(p);
      next.has(question.id) ? next.delete(question.id) : next.add(question.id);
      return next;
    });
  };

  const handleConfidence = (level) => {
    if (!question) return;
    setConfidence(p => ({ ...p, [question.id]: level }));
  };

  const progressPct = questions.length > 0
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;

  // ── Session done screen ──
  if (sessionDone) {
    return (
      <div className={styles.page}>
        <div className={styles.bg} />
        <SessionSummary
          stats={{
            total:      questions.length,
            correct:    correctCount,
            wrong:      answeredCount - correctCount - skippedCount,
            skipped:    skippedCount,
            bookmarked: bookmarks.size,
          }}
          onRetry={() => {
            setAnswers({}); setIsCorrectMap({}); setCurrentIdx(0);
            setSessionDone(false); fetchQuestions();
          }}
          onHome={() => router.push('/quiz')}
        />
      </div>
    );
  }

  // ── Loading ──
  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.bg} />
        <div className={styles.loadingWrap}>
          <div className={styles.loadingSpinner} />
          <div className={styles.loadingText}>Loading questions...</div>
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error || questions.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.bg} />
        <div className={styles.errorWrap}>
          <div className={styles.errorText}>
            {error || 'No questions found for the selected topics.'}
          </div>
          <button className={styles.retryBtn} onClick={fetchQuestions}>Retry</button>
          <button className={styles.retryBtn} onClick={() => router.push('/quiz')}
            style={{ marginTop: 8, background: 'none', color: '#475569' }}>
            ← Back
          </button>
        </div>
      </div>
    );
  }

  // ── Main render ──
  return (
    <>
      <Head>
        <title>Practice Session – BrainBlitz</title>
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div className={styles.page}>
        <div className={styles.bg} />

        <div className={styles.layout}>
          {/* Sidebar */}
          <SessionSidebar
            topics={topics}
            currentTopic={currentTopic}
            onTopicSelect={handleTopicSelect}
            progress={topicProgress}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          {/* Main */}
          <div className={styles.mainArea}>

            {/* Top Bar */}
            <div className={styles.topBar}>
              <button
                className={styles.menuBtn}
                onClick={() => setSidebarOpen(true)}
                title="Topics"
              >
                ☰
              </button>

              <div className={styles.topBarLogo}>
                <div className={styles.logoMark}>BB</div>
                <span className={styles.blue}>Brain</span>
                <span className={styles.orange}>Blitz</span>
              </div>

              <div className={styles.topBarInfo}>
                <div className={styles.topBarBreadcrumb}>
                  {exam} <span>›</span> {subject}
                  {currentTopic && currentTopic !== 'All Topics' && (
                    <> <span>›</span> {currentTopic}</>
                  )}
                </div>
              </div>

              <div className={styles.topBarRight}>
                <div className={styles.statsRow}>
                  <div className={styles.statChip}>
                    <span className={styles.statCorrect}>✓ {correctCount}</span>
                  </div>
                  <div className={styles.statChip}>
                    <span className={styles.statSkipped}>↷ {skippedCount}</span>
                  </div>
                </div>
                <div className={styles.progressText}>
                  <span className={styles.progressNum}>{currentIdx + 1}</span>
                  /{questions.length}
                </div>
                <button
                  className={styles.endBtn}
                  onClick={() => setSessionDone(true)}
                >
                  End
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className={styles.progressBarWrap}>
              <div
                className={styles.progressBarFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Question Number + Topic */}
            <div className={styles.qNumberRow}>
              <div className={styles.qNumber}>
                Question <span>{currentIdx + 1}</span> of {questions.length}
              </div>
              {currentTopic && currentTopic !== 'All Topics' && (
                <div className={styles.qTopicChip}>{currentTopic}</div>
              )}
            </div>

            {/* Confidence Selector (before answering) */}
            {!isAnswered && question && (
              <div className={styles.confidenceRow}>
                <span className={styles.confidenceLabel}>Confidence:</span>
                {[
                  { id: 'low',  label: '😬 Not sure' },
                  { id: 'mid',  label: '🤔 Maybe' },
                  { id: 'high', label: '😊 Confident' },
                ].map(c => (
                  <button
                    key={c.id}
                    className={`${styles.confidenceBtn} ${confidence[question.id] === c.id ? styles.confidenceActive : ''}`}
                    onClick={() => handleConfidence(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}

            {/* Question Card */}
            {question && (
              <QuestionCard
                question={question}
                questionNumber={currentIdx + 1}
                totalQuestions={questions.length}
                onAnswer={handleAnswer}
                onNext={goNext}
                onPrev={goPrev}
                onSkip={handleSkip}
                answered={isAnswered}
                isFirst={currentIdx === 0}
                isLast={currentIdx === questions.length - 1}
                bookmarked={bookmarks.has(question.id)}
                onBookmark={handleBookmark}
                onShowHint={() => setHintVisible(p => !p)}
                hintVisible={hintVisible}
                hint={question.hint}
              />
            )}

            {/* Explanation Panel */}
            {isAnswered && question && answers[question.id] !== '__SKIPPED__' && (
              <ExplanationPanel
                explanation={question.explanation}
                isCorrect={isCorrectMap[question.id]}
                correctAnswer={question.correct}
                userAnswer={answers[question.id]}
                questionType={question.type}
              />
            )}

          </div>
        </div>
      </div>
    </>
  );
}

export default function PracticeSessionWrapper() {
  return (
    <ProtectedRoute>
      <PracticeSession />
    </ProtectedRoute>
  );
}