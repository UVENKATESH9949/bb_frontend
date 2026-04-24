import McqQuestion from '../../components/questions/McqQuestion'
import DIQuestion  from '../../components/questions/Diquestion'
import MultiCorrectQuestion from '../../components/questions/Multicorrectquestion'
import TrueFalseQuestion from '../../components/questions/Truefalsequestion'
import FillBlankQuestion from '../../components/questions/FillBlankQuestion'

const MCQ_TYPES          = ['mcq']
const DI_TYPES           = ['table_di', 'bar_chart_di', 'pie_chart_di', 'line_graph_di', 'caselet_di']
const MULTI_CORRECT_TYPES = ['multi_correct', ]
const TRUE_FALSE_TYPES = ['true_false']
const FILL_BLANK_TYPES = ['fill_blank']

export default function MockQuestionRenderer({
  question,
  selectedAnswer,
  onAnswer,
  isMarked,
  onMark,
  showResult = false,
}) {
  if (!question) return null
  const type = (question.type || question.questionType || '').toLowerCase()

  if (MCQ_TYPES.includes(type)) {
    return (
      <McqQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
        hideMeta
      />
    )
  }

  if (DI_TYPES.includes(type)) {
    return (
      <DIQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
      />
    )
  }

  if (MULTI_CORRECT_TYPES.includes(type)) {
    return (
      <MultiCorrectQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
        hideMeta
      />
    )
  }

  if (TRUE_FALSE_TYPES.includes(type)) {
    return (
      <TrueFalseQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
        hideMeta
      />
    )
  }

  if (FILL_BLANK_TYPES.includes(type)) {
    return (
      <FillBlankQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
        hideSubmit={true}
        hideMeta
      />
    )
  }

  return (
    <div style={{
      padding: '18px 20px',
      borderRadius: 14,
      border: '1px solid rgba(245, 158, 11, 0.28)',
      background: 'rgba(245, 158, 11, 0.08)',
      color: 'var(--text)',
      lineHeight: 1.6,
    }}>
      This mock question type is temporarily disabled in phase 1. Only MCQ, DI and Multi-Correct questions are active right now.
    </div>
  )
}