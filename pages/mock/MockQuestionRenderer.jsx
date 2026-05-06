import McqQuestion from '../../components/questions/McqQuestion'
import DIQuestion from '../../components/questions/Diquestion'
import MultiCorrectQuestion from '../../components/questions/Multicorrectquestion'
import TrueFalseQuestion from '../../components/questions/Truefalsequestion'
import FillBlankQuestion from '../../components/questions/FillBlankQuestion'
import ArrangementQuestion from '../../components/questions/ArrangementQuestion'
import ImageQuestion from '@/components/questions/ImageQuestion'
import CodeSnippetQuestion from '../../components/questions/CodeSnippetQuestion'
import WritingQuestion from '../../components/questions/WritingQuestion'

const MCQ_TYPES = ['mcq', 'synonym_antonym', 'error_spotting']
const DI_TYPES = ['reading_comprehension', 'cloze_test', 'table_di', 'bar_chart_di', 'pie_chart_di', 'line_graph_di', 'caselet_di']
const CODE_TYPES = ['code_output', 'code_fill', 'sql_output', 'flowchart_mcq', 'code_write', 'code_debug']
const WRITING_TYPES = ['writing', 'mail_write', 'essay_write', 'text_answer']
const MULTI_CORRECT_TYPES = ['multi_correct']
const TRUE_FALSE_TYPES = ['true_false']
const FILL_BLANK_TYPES = ['fill_blank', 'text']
const ARRANGEMENT_TYPES = ['arrangement', 'para_jumble', 'sentence_arrangement']
const IMAGE_TYPES = [
  'mirror_image', 'water_image', 'image_options',
  'pattern_matrix', 'odd_one_out', 'figure_series', 'image_mcq'
]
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
        groupedQuestion={question}
        selectedAnswers={selectedAnswer || {}}
        onAnswer={(subQuestionId, answer) => {
          onAnswer({
            ...(selectedAnswer || {}),
            [subQuestionId]: answer,
          })
        }}
        showResult={showResult}
      />
    )
  }

  if (CODE_TYPES.includes(type)) {
    return (
      <CodeSnippetQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
      />
    )
  }

  if (WRITING_TYPES.includes(type)) {
    return (
      <WritingQuestion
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

  if (ARRANGEMENT_TYPES.includes(type)) {
    return (
      <ArrangementQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
      // no onSubmit prop here — hides the button
      />
    )
  }

  if (IMAGE_TYPES.includes(type)) {
    return (
      <ImageQuestion
        question={question}
        selectedAnswer={selectedAnswer}
        onAnswer={onAnswer}
        isMarked={isMarked}
        onMark={onMark}
        showResult={showResult}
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
      This mock question type is not supported yet: <strong>{type || 'unknown'}</strong>.
    </div>
  )
}
