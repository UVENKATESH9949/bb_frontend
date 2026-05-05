const MCQ_TYPES = ['MCQ', 'MULTI_CORRECT', 'TRUE_FALSE', 'SYNONYM_ANTONYM', 'ERROR_SPOTTING']
const FILL_TYPES = ['FILL_BLANK', 'TEXT_ANSWER']
const ARRANGEMENT_TYPES = ['SENTENCE_ARRANGEMENT', 'PARA_JUMBLE']
const IMAGE_TYPES = ['MIRROR_IMAGE', 'WATER_IMAGE', 'IMAGE_MCQ', 'IMAGE_OPTIONS', 'PATTERN_MATRIX', 'ODD_ONE_OUT', 'FIGURE_SERIES']
const CODING_TYPES = ['CODE_WRITE', 'CODE_DEBUG']
const SNIPPET_TYPES = ['CODE_OUTPUT', 'CODE_FILL', 'SQL_OUTPUT', 'FLOWCHART_MCQ']
const GROUP_TYPES = ['READING_COMPREHENSION', 'CLOZE_TEST', 'TABLE_DI', 'BAR_CHART_DI', 'PIE_CHART_DI', 'LINE_GRAPH_DI', 'CASELET_DI']
const WRITING_TYPES = ['EMAIL_WRITE', 'ESSAY_WRITE', 'SPEECH_ROUND', 'LISTENING_COMP']

const trim = (value) => typeof value === 'string' ? value.trim() : value
const asNullable = (value) => {
  const normalized = trim(value)
  return normalized ? normalized : null
}
const asNumber = (value, fallback = null) => {
  if (value === '' || value === null || value === undefined) return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const isMcqType = (type) => MCQ_TYPES.includes(type)
const isFillType = (type) => FILL_TYPES.includes(type)
const isArrangementType = (type) => ARRANGEMENT_TYPES.includes(type)
const isImageType = (type) => IMAGE_TYPES.includes(type)
const isCodingType = (type) => CODING_TYPES.includes(type)
const isSnippetType = (type) => SNIPPET_TYPES.includes(type)
const isGroupType = (type) => GROUP_TYPES.includes(type)
const isWritingType = (type) => WRITING_TYPES.includes(type)

const normalizeExplanation = (questionExplanation) => {
  if (!questionExplanation) return null

  const methods = (questionExplanation.methods || [])
    .map((method, index) => ({
      title: trim(method?.title),
      description: trim(method?.description),
      displayOrder: asNumber(method?.displayOrder, index + 1),
      isActive: method?.isActive !== false,
    }))
    .filter((method) => method.title || method.description)

  const normalized = {
    whatIsAsked: trim(questionExplanation.whatIsAsked) || '',
    whatIsGiven: trim(questionExplanation.whatIsGiven) || '',
    whatApproach: trim(questionExplanation.whatApproach) || '',
    howToSolve: trim(questionExplanation.howToSolve) || '',
    methods,
  }

  return normalized
}

const buildCommonPayload = (form, { includeLanguage = true, questionTextKey = 'questionText' } = {}) => {
  const payload = {
    [questionTextKey]: trim(form[questionTextKey] || form.questionText || ''),
    questionType: form.questionType,
    examCategory: form.examCategory,
    examType: form.examType,
    subject: trim(form.subject || ''),
    topic: asNullable(form.topic),
    difficultyLevel: form.difficultyLevel,
    marks: asNumber(form.marks, 1),
    negativeMarks: asNumber(form.negativeMarks, 0),
    hint: asNullable(form.hint),
    questionExplanation: normalizeExplanation(form.questionExplanation),
    isAiGenerated: !!form.isAiGenerated,
  }

  if (includeLanguage) {
    payload.language = form.language || 'ENGLISH'
  }

  return payload
}

const getTrueFalseOptions = () => ([
  { optionText: 'True', isCorrect: false, optionOrder: 1 },
  { optionText: 'False', isCorrect: false, optionOrder: 2 },
])

const normalizeMcqOptions = (options = [], fallbackForTrueFalse = false) => {
  const hasMeaningfulOption = options.some((option) => trim(option?.optionText) || asNullable(option?.optionImageUrl))
  const source = fallbackForTrueFalse && !hasMeaningfulOption ? getTrueFalseOptions() : options

  return source
    .map((option, index) => ({
      optionText: trim(option?.optionText || ''),
      optionImageUrl: asNullable(option?.optionImageUrl),
      isCorrect: !!option?.isCorrect,
      optionOrder: index + 1,
    }))
    .filter((option) => option.optionText || option.optionImageUrl)
}

const normalizeFillBlanks = (form) => {
  const answers = (form.correctAnswers || []).map(trim).filter(Boolean)
  return answers.map((answer, index) => ({
    blankPosition: index + 1,
    correctAnswer: answer,
    alternateAnswers: [],
    caseSensitive: !!form.isCaseSensitive,
  }))
}

const normalizeImageOptions = (imageOptions = []) => (
  imageOptions
    .map((option, index) => ({
      optionText: trim(option?.optionText || ''),
      optionImageUrl: asNullable(option?.imageUrl || option?.optionImageUrl),
      isCorrect: !!option?.isCorrect,
      optionOrder: index + 1,
    }))
    .filter((option) => option.optionText || option.optionImageUrl)
)

const buildImagePayload = (form) => {
  const commonPayload = buildCommonPayload(form)
  const { questionType, ...basePayload } = commonPayload
  const payload = {
    ...basePayload,
    imageQuestionType: form.questionType,
    mainImageUrl: trim(form.imageUrl || ''),
    supportingImageUrls: [],
    options: [],
  }

  if (form.questionType === 'IMAGE_MCQ') {
    payload.options = normalizeMcqOptions(form.options)
    return payload
  }

  if (form.questionType === 'IMAGE_OPTIONS' || form.questionType === 'MIRROR_IMAGE' || form.questionType === 'WATER_IMAGE') {
    payload.supportingImageUrls = [asNullable(form.answerImageUrl)].filter(Boolean)
    payload.options = normalizeImageOptions(form.imageOptions)
    return payload
  }

  if (form.questionType === 'PATTERN_MATRIX') {
    payload.supportingImageUrls = (form.matrixImages || []).map(asNullable).filter(Boolean)
    payload.options = normalizeImageOptions(form.imageOptions)
    return payload
  }

  if (form.questionType === 'ODD_ONE_OUT' || form.questionType === 'FIGURE_SERIES') {
    const figureImages = (form.figureImages || []).map(asNullable).filter(Boolean)
    payload.supportingImageUrls = figureImages
    payload.options = figureImages.map((_, index) => ({
      optionText: `Figure ${index + 1}`,
      optionImageUrl: null,
      isCorrect: form.correctFigureIndex === index,
      optionOrder: index + 1,
    }))
  }

  return payload
}

// REPLACE the entire buildGroupPayload function with this:

const buildGroupPayload = (form) => {
  const isChartType = ['BAR_CHART_DI', 'PIE_CHART_DI', 'LINE_GRAPH_DI'].includes(form.questionType)
  const isTableType = form.questionType === 'TABLE_DI'
  const isPassageType = ['READING_COMPREHENSION', 'CLOZE_TEST', 'CASELET_DI'].includes(form.questionType)

  return {
    groupType: form.questionType,
    examCategory: form.examCategory,
    examType: form.examType,
    title: asNullable(form.groupTitle) || 'Untitled Group',
    subject: trim(form.subject || ''),
    topic: asNullable(form.topic),
    language: form.language || 'ENGLISH',
    passageText: isPassageType ? asNullable(form.passageText) : null,
    passageTextHindi: isPassageType ? asNullable(form.passageTextHindi) : null,
    tableDataJson: isTableType ? asNullable(form.tableDataJson) : null,
    chartDataJson: isChartType ? asNullable(form.chartDataJson) : null,
    chartImageUrl: isChartType ? asNullable(form.chartImageUrl) : null,
    blankCount: form.questionType === 'CLOZE_TEST' ? (form.blankCount || null) : null,
    instructions: asNullable(form.instructions),
    instructionsHindi: asNullable(form.instructionsHindi),
  }
}

const buildWritingPayload = (form) => {
  const writingTypeMap = {
    EMAIL_WRITE: 'FORMAL_MAIL',
    ESSAY_WRITE: 'ESSAY',
    SPEECH_ROUND: 'SPEECH',
    LISTENING_COMP: 'LISTENING',
  }

  const evaluationCriteria = {
    rubric: trim(form.evaluationRubric || ''),
    topicTitle: trim(form.topicTitle || ''),
    audioTranscript: trim(form.audioTranscript || ''),
  }

  const hasEvaluationCriteria = Object.values(evaluationCriteria).some(Boolean)
  const commonPayload = buildCommonPayload(form)
  const { questionType, ...basePayload } = commonPayload

  return {
    ...basePayload,
    prompt: trim(form.prompt || form.questionText || ''),
    writingType: writingTypeMap[form.questionType],
    minWords: asNumber(form.minWords, 0),
    maxWords: asNumber(form.maxWords, 300),
    evaluationCriteriaJson: hasEvaluationCriteria ? JSON.stringify(evaluationCriteria) : null,
    sampleAnswer: asNullable(form.sampleAnswer),
    audioUrl: asNullable(form.audioUrl),
    speechDurationSeconds: form.questionType === 'SPEECH_ROUND' ? asNumber(form.speechDurationSeconds, 120) : null,
    transcriptUrl: form.questionType === 'LISTENING_COMP' ? asNullable(form.transcriptUrl) : null,
    maxFileSizeMb: form.questionType === 'SPEECH_ROUND' ? asNumber(form.maxFileSizeMb, null) : null,
    gradingType: form.gradingType || 'MANUAL',
    maxScore: asNumber(form.maxScore, null),
    rubricJson: asNullable(form.evaluationRubric),
  }
}

const buildCodingPayload = (form) => ({
  ...buildCommonPayload(form, { includeLanguage: false, questionTextKey: 'problemStatement' }),
  problemStatement: trim(form.problemStatement || form.questionText || ''),
  inputFormat: asNullable(form.inputFormat),
  outputFormat: asNullable(form.outputFormat),
  constraints: asNullable(form.constraints),
  codeSnippet: asNullable(form.starterCode),
  solutionCode: asNullable(form.solutionCode),
  supportedLanguages: (form.supportedLanguages || []).filter(Boolean),
  timeComplexity: asNullable(form.timeComplexity),
  spaceComplexity: asNullable(form.spaceComplexity),
})

const buildSnippetPayload = (form) => {
  const payload = {
    ...buildCommonPayload(form, { includeLanguage: false }),
    codeSnippet: trim(form.codeSnippet || ''),
    programmingLanguage: form.programmingLanguage || null,
    sqlTableDataJson: form.questionType === 'SQL_OUTPUT' ? asNullable(form.sqlTableDataJson) : null,
    sqlQuery: form.questionType === 'SQL_OUTPUT' ? asNullable(form.sqlQuery) : null,
    blankLineNumber: form.questionType === 'CODE_FILL' ? asNumber(form.blankLineNumber, 1) : null,
    acceptedAnswers: form.questionType === 'CODE_FILL'
      ? (form.correctAnswers || []).map(trim).filter(Boolean)
      : null,
    flowchartImageUrl: form.questionType === 'FLOWCHART_MCQ' ? asNullable(form.flowchartImageUrl) : null,
    options: form.questionType === 'CODE_FILL' ? null : normalizeMcqOptions(form.options),
  }

  return payload
}

export const buildQuestionPayload = (form) => {
  if (isMcqType(form.questionType)) {
    return {
      ...buildCommonPayload(form),
      options: normalizeMcqOptions(form.options, form.questionType === 'TRUE_FALSE'),
    }
  }

  if (isFillType(form.questionType)) {
    return {
      ...buildCommonPayload(form),
      blanks: normalizeFillBlanks(form),
    }
  }

  if (isArrangementType(form.questionType)) {
    const segments = (form.items || []).map(trim).filter(Boolean)
    const commonPayload = buildCommonPayload(form)
    const { questionType, ...basePayload } = commonPayload
    return {
      ...basePayload,
      arrangementType: form.questionType === 'PARA_JUMBLE' ? 'PARAGRAPH' : 'SENTENCE',
      segments,
correctOrder: trim(form.correctOrder || ''),
    }
  }

  if (isImageType(form.questionType)) return buildImagePayload(form)
  if (isCodingType(form.questionType)) return buildCodingPayload(form)
  if (isSnippetType(form.questionType)) return buildSnippetPayload(form)
  if (isGroupType(form.questionType)) return buildGroupPayload(form)
  if (isWritingType(form.questionType)) return buildWritingPayload(form)

  return buildCommonPayload(form)
}

export const validateQuestionForm = (form) => {
  const type = form.questionType
  const explanation = normalizeExplanation(form.questionExplanation)

  if (!form.examCategory) return 'Exam category is required'
  if (!form.examType) return 'Exam type is required'

  if (isGroupType(type)) {
    if (!type) return 'Question type is required'
    if (['READING_COMPREHENSION', 'CLOZE_TEST', 'CASELET_DI'].includes(type) && !trim(form.passageText)) {
      return 'Passage / group content is required'
    }
    // REPLACE the DI validation check with this:

if (['TABLE_DI'].includes(type) && !trim(form.tableDataJson)) {
  return 'Table data JSON is required for Table DI'
}
if (['BAR_CHART_DI', 'PIE_CHART_DI', 'LINE_GRAPH_DI'].includes(type)
    && !trim(form.chartDataJson)
    && !trim(form.chartImageUrl)) {
  return 'Chart data JSON or chart image is required'
}
    return null
  }

  if (!form.difficultyLevel) return 'Difficulty level is required'
  if (!trim(form.subject)) return 'Subject is required'

  if (!explanation?.whatIsAsked) return 'Explanation: "What is Asked" is required'
  if (!explanation?.howToSolve) return 'Explanation: "How to Solve" is required'

  if (isCodingType(type)) {
    if (!trim(form.problemStatement || form.questionText)) return 'Problem statement is required'
    if (!(form.supportedLanguages || []).length) return 'At least one supported language is required'
    return null
  }

  if (isWritingType(type)) {
    if (!trim(form.prompt || form.questionText)) return 'Prompt is required'
    if (type === 'LISTENING_COMP' && !trim(form.audioUrl)) return 'Audio URL is required for listening comprehension'
    return null
  }

  if (!trim(form.questionText)) return 'Question text is required'

  if (isMcqType(type)) {
    const options = normalizeMcqOptions(form.options, type === 'TRUE_FALSE')
    if (options.length < 2) return 'At least 2 options are required'
    if (!options.some((option) => option.isCorrect)) return 'Mark at least one correct option'
    return null
  }

  if (isFillType(type)) {
    if (!normalizeFillBlanks(form).length) return 'At least one accepted answer is required'
    return null
  }

  if (isArrangementType(type)) {
    const segments = (form.items || []).map(trim).filter(Boolean)
    if (segments.length < 3) return 'At least 3 arrangement items are required'
    return null
  }

  if (isImageType(type)) {
    if (!trim(form.imageUrl)) return 'Main image URL is required'
    const payload = buildImagePayload(form)
    if ((payload.supportingImageUrls || []).length === 0 && ['PATTERN_MATRIX', 'ODD_ONE_OUT', 'FIGURE_SERIES'].includes(type)) {
      return 'Supporting images are required for this image question type'
    }
    if ((payload.options || []).length < 2) return 'At least 2 options are required for image questions'
    if (!(payload.options || []).some((option) => option.isCorrect)) return 'Mark at least one correct image option'
    return null
  }

  if (isSnippetType(type)) {
    if (!trim(form.codeSnippet)) return 'Code snippet is required'
    if (!form.programmingLanguage) return 'Programming language is required'
    if (type === 'CODE_FILL') {
      if (!asNumber(form.blankLineNumber, null)) return 'Blank line number is required for code fill'
      if (!(form.correctAnswers || []).map(trim).filter(Boolean).length) return 'Accepted answers are required for code fill'
      return null
    }
    const options = normalizeMcqOptions(form.options)
    if (options.length < 2) return 'At least 2 options are required'
    if (!options.some((option) => option.isCorrect)) return 'Mark at least one correct option'
    return null
  }

  return null
}
