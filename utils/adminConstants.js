// utils/adminConstants.js
// Mirrors your Java enums exactly — single source of truth for frontend

export const EXAM_CATEGORIES = [
  { value: 'GOVT_EXAM',           label: 'Government Exam' },
  { value: 'SOFTWARE_PLACEMENT',  label: 'Software Placement' },
  { value: 'CODING',              label: 'Coding / DSA' },
  { value: 'CORE_CS',             label: 'Core CS' },
];

export const EXAM_TYPES = [
  // Govt
  { value: 'SSC_CGL',      label: 'SSC CGL',      category: 'GOVT_EXAM' },
  { value: 'SSC_CHSL',     label: 'SSC CHSL',     category: 'GOVT_EXAM' },
  { value: 'SSC_MTS',      label: 'SSC MTS',      category: 'GOVT_EXAM' },
  { value: 'RRB_NTPC',     label: 'RRB NTPC',     category: 'GOVT_EXAM' },
  { value: 'RRB_GROUP_D',  label: 'RRB Group D',  category: 'GOVT_EXAM' },
  { value: 'RRB_JE',       label: 'RRB JE',       category: 'GOVT_EXAM' },
  { value: 'UPSC_CSE',     label: 'UPSC CSE',     category: 'GOVT_EXAM' },
  { value: 'UPSC_CAPF',    label: 'UPSC CAPF',    category: 'GOVT_EXAM' },
  { value: 'STATE_PSC',    label: 'State PSC',    category: 'GOVT_EXAM' },
  { value: 'BANKING_IBPS', label: 'IBPS Banking', category: 'GOVT_EXAM' },
  { value: 'BANKING_SBI',  label: 'SBI Banking',  category: 'GOVT_EXAM' },
  { value: 'RAILWAYS_ALP', label: 'Railways ALP', category: 'GOVT_EXAM' },
  // Placement
  { value: 'TCS_NQT',      label: 'TCS NQT',      category: 'SOFTWARE_PLACEMENT' },
  { value: 'TCS_DIGITAL',  label: 'TCS Digital',  category: 'SOFTWARE_PLACEMENT' },
  { value: 'INFOSYS',      label: 'Infosys',      category: 'SOFTWARE_PLACEMENT' },
  { value: 'ACCENTURE',    label: 'Accenture',    category: 'SOFTWARE_PLACEMENT' },
  { value: 'WIPRO',        label: 'Wipro',        category: 'SOFTWARE_PLACEMENT' },
  { value: 'COGNIZANT',    label: 'Cognizant',    category: 'SOFTWARE_PLACEMENT' },
  { value: 'HCL',          label: 'HCL',          category: 'SOFTWARE_PLACEMENT' },
  { value: 'CAPGEMINI',    label: 'Capgemini',    category: 'SOFTWARE_PLACEMENT' },
  { value: 'ZOHO',         label: 'Zoho',         category: 'SOFTWARE_PLACEMENT' },
  { value: 'AMAZON',       label: 'Amazon',       category: 'SOFTWARE_PLACEMENT' },
  { value: 'GOOGLE',       label: 'Google',       category: 'SOFTWARE_PLACEMENT' },
  { value: 'MICROSOFT',    label: 'Microsoft',    category: 'SOFTWARE_PLACEMENT' },
  // Coding
  { value: 'GATE_CS',                  label: 'GATE CS',                  category: 'CODING' },
  { value: 'PLACEMENT_DSA',            label: 'Placement DSA',            category: 'CODING' },
  { value: 'COMPETITIVE_PROGRAMMING',  label: 'Competitive Programming',  category: 'CODING' },
  { value: 'GENERAL',                  label: 'General',                  category: 'CODING' },
];

export const DIFFICULTY_LEVELS = [
  { value: 'LEVEL_1',  label: 'Level 1 (Easiest)' },
  { value: 'LEVEL_2',  label: 'Level 2' },
  { value: 'LEVEL_3',  label: 'Level 3' },
  { value: 'LEVEL_4',  label: 'Level 4' },
  { value: 'LEVEL_5',  label: 'Level 5 (Medium)' },
  { value: 'LEVEL_6',  label: 'Level 6' },
  { value: 'LEVEL_7',  label: 'Level 7' },
  { value: 'LEVEL_8',  label: 'Level 8' },
  { value: 'LEVEL_9',  label: 'Level 9' },
  { value: 'LEVEL_10', label: 'Level 10 (Hardest)' },
];

export const LANGUAGES = [
  { value: 'ENGLISH',   label: 'English' },
  { value: 'HINDI',     label: 'Hindi' },
  { value: 'BILINGUAL', label: 'Bilingual' },
];

export const QUESTION_TYPES = [
  // Standard
  { value: 'MCQ',              label: 'MCQ',                    group: 'Standard',    endpoint: 'mcq' },
  { value: 'MULTI_CORRECT',    label: 'Multi Correct',          group: 'Standard',    endpoint: 'mcq' },
  { value: 'TRUE_FALSE',       label: 'True / False',           group: 'Standard',    endpoint: 'mcq' },
  { value: 'FILL_BLANK',       label: 'Fill in the Blank',      group: 'Standard',    endpoint: 'fill-blank' },
  { value: 'TEXT_ANSWER',      label: 'Text Answer',            group: 'Standard',    endpoint: 'fill-blank' },
  { value: 'SYNONYM_ANTONYM',  label: 'Synonym / Antonym',      group: 'Standard',    endpoint: 'mcq' },
  { value: 'ERROR_SPOTTING',   label: 'Error Spotting',         group: 'Standard',    endpoint: 'mcq' },
  // Arrangement
  { value: 'SENTENCE_ARRANGEMENT', label: 'Sentence Arrangement', group: 'Arrangement', endpoint: 'arrangement' },
  { value: 'PARA_JUMBLE',          label: 'Para Jumble',          group: 'Arrangement', endpoint: 'arrangement' },
  // Image
  { value: 'MIRROR_IMAGE',    label: 'Mirror Image',    group: 'Image', endpoint: 'image' },
  { value: 'WATER_IMAGE',     label: 'Water Image',     group: 'Image', endpoint: 'image' },
  { value: 'IMAGE_MCQ',       label: 'Image MCQ',       group: 'Image', endpoint: 'image' },
  { value: 'IMAGE_OPTIONS',   label: 'Image Options',   group: 'Image', endpoint: 'image' },
  { value: 'PATTERN_MATRIX',  label: 'Pattern Matrix',  group: 'Image', endpoint: 'image' },
  { value: 'ODD_ONE_OUT',     label: 'Odd One Out',     group: 'Image', endpoint: 'image' },
  { value: 'FIGURE_SERIES',   label: 'Figure Series',   group: 'Image', endpoint: 'image' },
  // Code
  { value: 'CODE_WRITE',   label: 'Code Write',    group: 'Coding',  endpoint: 'coding' },
  { value: 'CODE_DEBUG',   label: 'Code Debug',    group: 'Coding',  endpoint: 'coding' },
  { value: 'CODE_OUTPUT',  label: 'Code Output',   group: 'Snippet', endpoint: 'code-snippet' },
  { value: 'CODE_FILL',    label: 'Code Fill',     group: 'Snippet', endpoint: 'code-snippet' },
  { value: 'SQL_OUTPUT',   label: 'SQL Output',    group: 'Snippet', endpoint: 'code-snippet' },
  { value: 'FLOWCHART_MCQ', label: 'Flowchart MCQ', group: 'Snippet', endpoint: 'code-snippet' },
  // Verbal / DI (groups)
  { value: 'READING_COMPREHENSION', label: 'Reading Comprehension', group: 'Group', endpoint: 'groups' },
  { value: 'CLOZE_TEST',            label: 'Cloze Test',            group: 'Group', endpoint: 'groups' },
  { value: 'TABLE_DI',              label: 'Table DI',              group: 'Group', endpoint: 'groups' },
  { value: 'BAR_CHART_DI',          label: 'Bar Chart DI',          group: 'Group', endpoint: 'groups' },
  { value: 'PIE_CHART_DI',          label: 'Pie Chart DI',          group: 'Group', endpoint: 'groups' },
  { value: 'LINE_GRAPH_DI',         label: 'Line Graph DI',         group: 'Group', endpoint: 'groups' },
  { value: 'CASELET_DI',            label: 'Caselet DI',            group: 'Group', endpoint: 'groups' },
  // Writing
  { value: 'EMAIL_WRITE',         label: 'Email Writing',         group: 'Writing', endpoint: 'writing' },
  { value: 'ESSAY_WRITE',         label: 'Essay Writing',         group: 'Writing', endpoint: 'writing' },
  { value: 'SPEECH_ROUND',        label: 'Speech Round',          group: 'Writing', endpoint: 'writing' },
  { value: 'LISTENING_COMP',      label: 'Listening Comprehension', group: 'Writing', endpoint: 'writing' },
];

export const QUESTION_TYPE_GROUPS = ['Standard', 'Arrangement', 'Image', 'Coding', 'Snippet', 'Group', 'Writing'];

export const PROGRAMMING_LANGUAGES = [
  { value: 'JAVA',       label: 'Java' },
  { value: 'PYTHON',     label: 'Python' },
  { value: 'CPP',        label: 'C++' },
  { value: 'C',          label: 'C' },
  { value: 'JAVASCRIPT', label: 'JavaScript' },
  { value: 'SQL',        label: 'SQL' },
];

// Helper: get label from value
export const getLabel = (list, value) =>
  list.find(i => i.value === value)?.label || value;

// Helper: difficulty badge color
export const difficultyColor = (level) => {
  const n = parseInt(level?.replace('LEVEL_', '') || '5');
  if (n <= 3) return '#22c55e';
  if (n <= 6) return '#f59e0b';
  return '#ef4444';
};