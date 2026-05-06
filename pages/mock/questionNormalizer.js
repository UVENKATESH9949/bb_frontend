const TYPE_ALIASES = {
  MCQ: 'mcq',
  SYNONYM_ANTONYM: 'mcq',
  ERROR_SPOTTING: 'mcq',
  MULTI_CORRECT: 'multi_correct',
  TRUE_FALSE: 'true_false',
  FILL_BLANK: 'fill_blank',
  TEXT_ANSWER: 'writing',
  SENTENCE_ARRANGEMENT: 'sentence_arrangement',
  PARA_JUMBLE: 'para_jumble',
  IMAGE_MCQ: 'image_mcq',
  CODE_OUTPUT: 'code_output',
  CODE_FILL: 'code_fill',
  SQL_OUTPUT: 'sql_output',
  CODE_WRITE: 'code_write',
  CODE_DEBUG: 'code_debug',
  MAIL_WRITE: 'writing',
  ESSAY_WRITE: 'writing',
  READING_COMPREHENSION: 'reading_comprehension',
  CLOZE_TEST: 'cloze_test',
  TABLE_DI: 'table_di',
  BAR_CHART_DI: 'bar_chart_di',
  PIE_CHART_DI: 'pie_chart_di',
  LINE_GRAPH_DI: 'line_graph_di',
  CASELET_DI: 'caselet_di',
}

const GROUP_TYPE_ALIASES = {
  READING_COMPREHENSION: 'reading_comprehension',
  CLOZE_TEST: 'cloze_test',
  TABLE_DI: 'table_di',
  BAR_CHART_DI: 'bar_chart_di',
  PIE_CHART_DI: 'pie_chart_di',
  LINE_GRAPH_DI: 'line_graph_di',
  CASELET_DI: 'caselet_di',
}

export const parseJsonValue = (value, fallback) => {
  if (value === null || value === undefined || value === '') return fallback
  if (typeof value !== 'string') return value
  try { return JSON.parse(value) } catch { return fallback }
}

const toType = value => {
  const raw = String(value || '').trim()
  if (!raw) return ''
  return TYPE_ALIASES[raw.toUpperCase()] || raw.toLowerCase()
}

const toGroupType = value => {
  const raw = String(value || '').trim()
  if (!raw) return ''
  return GROUP_TYPE_ALIASES[raw.toUpperCase()] || raw.toLowerCase()
}

const explain = explanation => {
  if (!explanation) return ''
  if (typeof explanation === 'string') return explanation
  return [
    explanation.whatIsAsked && `Asked: ${explanation.whatIsAsked}`,
    explanation.whatIsGiven && `Given: ${explanation.whatIsGiven}`,
    explanation.whatApproach && `Approach: ${explanation.whatApproach}`,
    explanation.howToSolve,
  ].filter(Boolean).join('\n\n')
}

const normalizeOptions = (options = []) =>
  [...options]
    .sort((a, b) => (a.optionOrder || 0) - (b.optionOrder || 0))
    .map((opt, index) => ({
      ...opt,
      id: opt.optionId || opt.id || index,
      text: opt.optionText || opt.text || String(opt),
      optionText: opt.optionText || opt.text || String(opt),
      isCorrect: opt.isCorrect === true || opt.correct === true,
      correct: opt.isCorrect === true || opt.correct === true,
      imageUrl: opt.optionImageUrl || opt.imageUrl || null,
    }))

const recoverMultiCorrectOptions = source => {
  const given = source.explanation?.whatIsGiven || ''
  const answerText = source.explanation?.howToSolve || ''
  const values = (given.split(':').pop() || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)

  if (!values.length) return []

  const answerLine = answerText.match(/correct answers? (?:are|is)\s+([^\n.]+)/i)?.[1] || ''
  const correctValues = answerLine
    .split(/,|and/i)
    .map(value => value.trim())
    .filter(Boolean)

  return values.map((value, index) => ({
    id: index,
    optionId: index,
    optionText: value,
    text: value,
    correct: correctValues.includes(value),
    isCorrect: correctValues.includes(value),
  }))
}

const recoverMcqOptions = source => {
  const solution = source.explanation?.howToSolve || ''
  const correctText = solution.match(/correct answer:\s*([^\n.]+)/i)?.[1]?.trim()
  if (!correctText) return []

  const optionLines = solution
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !/^check options:?$/i.test(line))
    .map(line => line.split('→')[0].trim())
    .filter(line => line && !/correct answer/i.test(line) && !line.startsWith('"'))

  const uniqueOptions = [...new Set(optionLines)].filter(option => option.length <= 80)
  if (!uniqueOptions.includes(correctText)) uniqueOptions.push(correctText)

  return uniqueOptions.map((value, index) => ({
    id: index,
    optionId: index,
    optionText: value,
    text: value,
    correct: value.toLowerCase() === correctText.toLowerCase(),
    isCorrect: value.toLowerCase() === correctText.toLowerCase(),
  }))
}

const normalizeDifficulty = level => {
  const raw = String(level || '').replace('LEVEL_', '')
  const n = Number(raw)
  if (!Number.isFinite(n)) return level || 'Medium'
  if (n <= 3) return 'Easy'
  if (n <= 6) return 'Medium'
  if (n <= 8) return 'Hard'
  return 'Expert'
}

export const normalizeQuestion = source => {
  if (!source) return null

  const mcqOptions = normalizeOptions(source.mcqPayload?.options || source.options || [])
  const multiOptions = normalizeOptions(source.multiCorrectPayload?.options || [])
  const recoveredMultiOptions = source.questionType === 'MULTI_CORRECT' && !multiOptions.length
    ? recoverMultiCorrectOptions(source)
    : []
  const recoveredMcqOptions = !mcqOptions.length && !recoveredMultiOptions.length
    ? recoverMcqOptions(source)
    : []
  const options = multiOptions.length
    ? multiOptions
    : (recoveredMultiOptions.length ? recoveredMultiOptions : (mcqOptions.length ? mcqOptions : recoveredMcqOptions))
  const codePayload = source.codeSnippetPayload || {}
  const codingPayload = source.codingPayload || {}
  const writingPayload = source.writingPayload || {}
  const fillPayload = source.fillBlankPayload || {}
  const imagePayload = source.imagePayload || {}
  const arrangementPayload = source.arrangementPayload || {}
  const type = toType(source.questionType || source.type)
  const supportingImages = imagePayload.supportingImages || parseJsonValue(imagePayload.supportingImagesJson, [])
  const explicitOptionImages = imagePayload.optionImages || parseJsonValue(imagePayload.optionImagesJson, [])
  const optionImages = explicitOptionImages.length
    ? explicitOptionImages
    : (['image_mcq', 'mirror_image', 'water_image', 'image_options', 'odd_one_out'].includes(type) ? supportingImages : [])
  const starterCode = parseJsonValue(codingPayload.starterCodeJson, {})
  const supportedLanguages = parseJsonValue(codingPayload.supportedLanguagesJson, [])
  const approaches = parseJsonValue(codingPayload.approachesJson, [])
  const commonMistakes = parseJsonValue(codingPayload.commonMistakesJson, [])
  const companyTags = parseJsonValue(codingPayload.companyTagsJson, [])
  const correctOptions = options
    .map((opt, index) => opt.correct ? index : -1)
    .filter(index => index >= 0)

  return {
    ...source,
    type,
    questionType: type,
    question: source.questionText || codingPayload.problemStatement || source.question || '',
    questionText: source.questionText || codingPayload.problemStatement || source.question || '',
    explanation: explain(source.explanation),
    options,
    correctOptions,
    points: source.marks || source.points || 1,
    difficulty: normalizeDifficulty(source.difficultyLevel || source.difficulty),
    difficultyLevel: source.difficultyLevel,
    subject: source.subject,
    topic: source.topic,
    passageText: source.passageText || source.groupPayload?.passageText,
    imageUrl: imagePayload.mainImageUrl || imagePayload.imageUrl || source.questionImageUrl || source.imageUrl,
    optionImages,
    seriesImages: supportingImages,
    matrixImages: parseJsonValue(imagePayload.matrixImagesJson || imagePayload.matrixImages, []),
    correctOptionIndex: imagePayload.correctOptionIndex,
    fillBlankAnswers: fillPayload.blanks || fillPayload.answers || [],
    correctAnswer: fillPayload.correctAnswer || source.correctAnswer,
    acceptedAnswers: parseJsonValue(codePayload.acceptedAnswersJson, []),
    codeSnippet: codePayload.codeSnippet || codingPayload.buggyCodeJson || source.codeSnippet || '',
    codeLanguage: (codePayload.programmingLanguage || supportedLanguages[0] || 'JAVA').toLowerCase(),
    programmingLanguage: codePayload.programmingLanguage,
    sqlQuery: codePayload.sqlQuery,
    sqlTableData: parseJsonValue(codePayload.sqlTableDataJson, null),
    blankLineNumber: codePayload.blankLineNumber,
    problemStatement: codingPayload.problemStatement || source.questionText,
    inputFormat: codingPayload.inputFormat,
    outputFormat: codingPayload.outputFormat,
    constraints: codingPayload.constraints,
    realWorldContext: codingPayload.realWorldContext,
    starterCode,
    solutionCode: parseJsonValue(codingPayload.solutionCodeJson, {}),
    supportedLanguages,
    expectedTimeComplexity: codingPayload.expectedTimeComplexity,
    expectedSpaceComplexity: codingPayload.expectedSpaceComplexity,
    approaches,
    hints: codingPayload.hintsJson || [],
    testCases: codingPayload.testCases || [],
    solutionSteps: codingPayload.solutionSteps || [],
    commonMistakes,
    companyTags,
    bugDescription: codingPayload.bugDescription,
    minWords: writingPayload.minWords || source.minWords,
    maxWords: writingPayload.maxWords || source.maxWords,
    modelAnswer: writingPayload.modelAnswer || source.modelAnswer,
    arrangementPayload: {
      ...arrangementPayload,
      segments: arrangementPayload.segments || parseJsonValue(arrangementPayload.segmentsJson, []),
      correctOrder: arrangementPayload.correctOrder || source.correctOrder,
    },
  }
}

export const normalizeGroupedQuestion = group => {
  if (!group) return null
  const groupType = group.groupType || group.type || ''
  return {
    ...group,
    id: group.groupId || group.id,
    type: toGroupType(groupType),
    questionType: toGroupType(groupType),
    groupType,
    tableDataJson: group.tableDataJson,
    chartDataJson: group.chartDataJson,
    subQuestions: (group.subQuestions || []).map(normalizeQuestion).filter(Boolean),
  }
}

export const normalizeMockResponse = response => {
  const data = response?.data || response || {}
  const questions = (data.questions || []).map((item, index) => {
    if (item.itemType === 'GROUPED' || item.groupedQuestion) {
      const group = normalizeGroupedQuestion(item.groupedQuestion || item)
      return { ...item, id: group?.id || `group-${index}`, question: group, groupedQuestion: group }
    }
    const question = normalizeQuestion(item.question || item)
    return { ...item, id: question?.id || `question-${index}`, question, difficulty: question?.difficulty }
  }).filter(item => item.question)

  const test = {
    _id: data.id || 'demo-mock-test',
    title: `${data.examType || 'Demo'} Enterprise Mock`,
    description: response?.message || 'Frontend demo mock generated from Data.json.',
    instructions: 'Demo mode uses local Data.json and stores responses in the browser only.',
    timeLimitMinutes: data.timeLimitMinutes || 60,
    totalQuestions: data.totalQuestions || questions.length,
    totalMarks: data.maxPossibleScore || questions.reduce((sum, item) => sum + (item.question?.marks || item.question?.points || 1), 0),
    subject: data.examType || 'General',
    sections: [],
    questions,
  }

  const attempt = {
    _id: data.id || 'demo-attempt-001',
    currentSection: 0,
    sectionAttempts: [],
    startedAt: data.startTime || new Date().toISOString(),
    questions,
  }

  return { test, attempt }
}
