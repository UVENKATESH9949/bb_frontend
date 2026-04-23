/** scoreQuiz.js — calculates result from questions + answers */

export function scoreQuiz(questions, answers) {
  let correct = 0, wrong = 0, skipped = 0, score = 0
  const wrongItems = []

  questions.forEach(q => {
    const a = answers[q.id]
    const type = (q.type || '').toLowerCase()
    const marks = q.marks ?? q.points ?? 4
    const neg   = q.negativeMarks ?? 1
    const opts  = q.options || []

    // Detect empty answer
    const isEmpty = a === null || a === undefined || a === ''
      || (Array.isArray(a) && a.length === 0)

    if (isEmpty) { skipped++; return }

    let isCorrect = false
    let yourStr   = ''
    let correctStr = ''

    if (['mcq', 'image_mcq', 'code_output', 'sql_output',
         'flowchart_mcq', 'synonym_antonym', 'error_spotting',
         'table_di', 'bar_chart_di', 'pie_chart_di',
         'line_graph_di', 'caselet_di', 'reading_comprehension'].includes(type)) {
      const correctIdx = opts.findIndex(o => o.isCorrect || o.correct)
        ?? (q.correctOptions?.[0] ?? -1)
      isCorrect = a === correctIdx
      yourStr   = opts[a]?.optionText || opts[a]?.text || String(a)
      correctStr = opts[correctIdx]?.optionText || opts[correctIdx]?.text || ''
    }
    else if (type === 'true_false') {
      const correctIdx = q.correctOptions?.[0] ?? (q.correctAnswer === 'true' ? 0 : 1)
      isCorrect = a === correctIdx
      yourStr   = a === 0 ? 'True' : 'False'
      correctStr = correctIdx === 0 ? 'True' : 'False'
    }
    else if (type === 'multi_correct') {
      const correctIdxs = opts.map((o,i) => (o.isCorrect||o.correct) ? i : null).filter(i => i !== null).sort()
      const userIdxs    = [...a].sort((x,y) => x-y)
      isCorrect  = JSON.stringify(correctIdxs) === JSON.stringify(userIdxs)
      yourStr    = a.map(i => String.fromCharCode(65+i)).join(', ')
      correctStr = correctIdxs.map(i => String.fromCharCode(65+i)).join(', ')
    }
    else if (['fill_blank', 'text', 'code_fill'].includes(type)) {
      const blanks  = q.fillBlankAnswers || []
      const correct = q.correctAnswer || ''
      const accepted = q.acceptedAnswers
        ? String(q.acceptedAnswers).split(',').map(s => s.trim().toLowerCase())
        : []
      if (blanks.length > 0) {
        isCorrect = blanks.every((b, i) => {
          const uv = String(blanks.length === 1 ? a : (Array.isArray(a) ? a[i] : a) || '').trim()
          return b.caseSensitive ? uv === b.correctAnswer?.trim() : uv.toLowerCase() === b.correctAnswer?.trim().toLowerCase()
        })
        yourStr    = Array.isArray(a) ? a.join(', ') : String(a)
        correctStr = blanks.map(b => b.correctAnswer).join(', ')
      } else {
        const uv = String(a).trim().toLowerCase()
        isCorrect  = uv === correct.trim().toLowerCase() || accepted.includes(uv)
        yourStr    = String(a)
        correctStr = correct
      }
    }
    else if (['sentence_arrangement', 'para_jumble'].includes(type)) {
      const co   = q.correctOrder || q.arrangementQuestion?.correctOrder || ''
      isCorrect  = String(a) === co
      yourStr    = String(a)
      correctStr = co
    }
    else if (['cloze_test'].includes(type)) {
      const blanks = q.fillBlankAnswers || []
      const ansArr = Array.isArray(a) ? a : []
      isCorrect = blanks.every((b, i) => {
        const uv = String(ansArr[i] || '').trim().toLowerCase()
        return uv === b.correctAnswer?.trim().toLowerCase()
      })
      yourStr    = ansArr.join(', ')
      correctStr = blanks.map(b => b.correctAnswer).join(', ')
    }
    else if (['writing'].includes(type)) {
      // Writing questions: always marked as "attempted", score given manually
      isCorrect = true
      yourStr = String(a)
      correctStr = q.modelAnswer || '(Manual grading)'
    }

    if (isCorrect) {
      correct++; score += marks
    } else {
      wrong++; score -= neg
      wrongItems.push({
        question:    q.questionText || q.question,
        yourAnswer:  yourStr,
        correct:     correctStr,
        explanation: q.explanation,
        type,
      })
    }
  })

  const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0

  return { correct, wrong, skipped, score, accuracy, wrongItems }
}
