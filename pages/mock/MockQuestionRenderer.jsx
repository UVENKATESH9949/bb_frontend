import McqQuestion from '../../components/questions/McqQuestion'
import DIQuestion  from '../../components/questions/Diquestion'

const MCQ_TYPES = ['mcq']
const DI_TYPES  = ['table_di', 'bar_chart_di', 'pie_chart_di', 'line_graph_di', 'caselet_di']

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

  /*
   * Mock phase 1:
   * MCQ and DI types are active. Others wired one by one.
   */
  // import MultiCorrectQuestion from '../../components/questions/Multicorrectquestion'
  // import FillBlankQuestion from '../../components/questions/FillBlankQuestion'
  // import ArrangementQuestion from '../../components/questions/ArrangementQuestion'
  // import CodeSnippetQuestion from '../../components/questions/CodeSnippetQuestion'
  // import ImageQuestion from '../../components/questions/ImageQuestion'
  // import WritingQuestion from '../../components/questions/WritingQuestion'
  // import TrueFalseQuestion from '../../components/questions/Truefalsequestion'

  return (
    <div style={{
      padding: '18px 20px',
      borderRadius: 14,
      border: '1px solid rgba(245, 158, 11, 0.28)',
      background: 'rgba(245, 158, 11, 0.08)',
      color: 'var(--text)',
      lineHeight: 1.6,
    }}>
      This mock question type is temporarily disabled in phase 1. Only MCQ and DI questions are active right now.
    </div>
  )
}