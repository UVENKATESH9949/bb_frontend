/**
 * QuestionRenderer.jsx
 * Master router — maps every question type to its renderer.
 * All 30 types supported (basic now, advanced stubs for later phases).
 */

import McqQuestion         from './McqQuestion'
import FillBlankQuestion   from './FillBlankQuestion'
import ArrangementQuestion from './ArrangementQuestion'
import CodeSnippetQuestion from './CodeSnippetQuestion'
import ImageQuestion       from './ImageQuestion'
import WritingQuestion     from './WritingQuestion'
import TrueFalseQuestion    from './Truefalsequestion'
import MultiCorrectQuestion  from './Multicorrectquestion'
import DIQuestion            from './Diquestion'

// All supported question types
const MCQ_TYPES    = ['mcq', 'synonym_antonym', 'error_spotting']
const MULTI_TYPES  = ['multi_correct']
const TF_TYPES     = ['true_false']
const FILL_TYPES   = ['fill_blank', 'text']
const ARRANGE_TYPES = ['sentence_arrangement', 'para_jumble']
const CODE_TYPES   = ['code_output', 'code_fill', 'sql_output', 'flowchart_mcq', 'code_write', 'code_debug']
const VISUAL_TYPES = ['mirror_image', 'water_image', 'image_mcq', 'image_options', 'pattern_matrix', 'odd_one_out', 'figure_series']
const DI_TYPES     = ['table_di', 'bar_chart_di', 'pie_chart_di', 'line_graph_di', 'caselet_di']
const VERBAL_TYPES = ['reading_comprehension', 'cloze_test']
const WRITE_TYPES  = ['writing']
const ERROR_TYPES  = ['error_spotting']

export default function QuestionRenderer(props) {
  const { question } = props
  if (!question) return null

  const type = (question.type || question.questionType || '').toLowerCase()

  if (MCQ_TYPES.includes(type))     return <McqQuestion          {...props} />
  if (MULTI_TYPES.includes(type))   return <MultiCorrectQuestion {...props} />
  if (TF_TYPES.includes(type))      return <TrueFalseQuestion    {...props} />
  if (FILL_TYPES.includes(type))    return <FillBlankQuestion    {...props} />
  if (ARRANGE_TYPES.includes(type)) return <ArrangementQuestion  {...props} />
  if (CODE_TYPES.includes(type))    return <CodeSnippetQuestion  {...props} />
  if (VISUAL_TYPES.includes(type))  return <ImageQuestion        {...props} />
  if (DI_TYPES.includes(type))      return <DIQuestion           {...props} />
  if (VERBAL_TYPES.includes(type))  return <WritingQuestion      {...props} isReading />
  if (WRITE_TYPES.includes(type))   return <WritingQuestion      {...props} />

  // Fallback — treat unknown types as MCQ if options exist
  if (question.options?.length > 0) return <McqQuestion {...props} />
  return (
    <div style={{ padding: 24, color: '#64748b', fontSize: 14 }}>
      ⚠️ Unsupported question type: <strong>{type}</strong>
    </div>
  )
}