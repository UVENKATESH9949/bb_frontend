import { useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';

// ── Data Map ──────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: 'GENERAL',            label: 'General',           icon: '🌐', desc: 'All topics mixed' },
  { id: 'GOVT_EXAM',          label: 'Govt Exams',         icon: '🏛️', desc: 'SSC, RRB, UPSC & more' },
  { id: 'SOFTWARE_PLACEMENT', label: 'Software Placement', icon: '💼', desc: 'TCS, Infosys, Google & more' },
  { id: 'CODING',             label: 'DSA & Coding',       icon: '💻', desc: 'DSA, GATE, Competitive' },
  { id: 'CORE_CS',            label: 'Core CS',            icon: '🖥️', desc: 'DBMS, OS, Networks, OOP' },
]

const EXAM_TYPES = {
  GOVT_EXAM: [
    { id: 'SSC_CGL',      label: 'SSC CGL' },
    { id: 'SSC_CHSL',     label: 'SSC CHSL' },
    { id: 'SSC_MTS',      label: 'SSC MTS' },
    { id: 'RRB_NTPC',     label: 'RRB NTPC' },
    { id: 'RRB_GROUP_D',  label: 'RRB Group D' },
    { id: 'RRB_JE',       label: 'RRB JE' },
    { id: 'UPSC_CSE',     label: 'UPSC CSE' },
    { id: 'UPSC_CAPF',    label: 'UPSC CAPF' },
    { id: 'STATE_PSC',    label: 'State PSC' },
    { id: 'BANKING_IBPS', label: 'IBPS' },
    { id: 'BANKING_SBI',  label: 'SBI' },
    { id: 'RAILWAYS_ALP', label: 'Railways ALP' },
  ],
  SOFTWARE_PLACEMENT: [
    { id: 'TCS_NQT',    label: 'TCS NQT' },
    { id: 'TCS_DIGITAL',label: 'TCS Digital' },
    { id: 'INFOSYS',    label: 'Infosys' },
    { id: 'ACCENTURE',  label: 'Accenture' },
    { id: 'WIPRO',      label: 'Wipro' },
    { id: 'COGNIZANT',  label: 'Cognizant' },
    { id: 'HCL',        label: 'HCL' },
    { id: 'CAPGEMINI',  label: 'Capgemini' },
    { id: 'ZOHO',       label: 'Zoho' },
    { id: 'AMAZON',     label: 'Amazon' },
    { id: 'GOOGLE',     label: 'Google' },
    { id: 'MICROSOFT',  label: 'Microsoft' },
  ],
  CODING: [
    { id: 'GATE_CS',                  label: 'GATE CS' },
    { id: 'PLACEMENT_DSA',            label: 'Placement DSA' },
    { id: 'COMPETITIVE_PROGRAMMING',  label: 'Competitive Prog.' },
  ],
  CORE_CS: [
    { id: 'GENERAL', label: 'All Core CS' },
  ],
  GENERAL: [
    { id: 'GENERAL', label: 'All Topics' },
  ],
}

const SUBJECTS = {
  SSC_CGL:      ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'],
  SSC_CHSL:     ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'],
  SSC_MTS:      ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'],
  RRB_NTPC:     ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'],
  RRB_GROUP_D:  ['Quantitative Aptitude', 'Reasoning', 'General Science', 'General Awareness'],
  RRB_JE:       ['Quantitative Aptitude', 'Reasoning', 'General Awareness', 'Technical'],
  UPSC_CSE:     ['General Studies', 'Current Affairs', 'History', 'Geography', 'Polity', 'Economy'],
  UPSC_CAPF:    ['General Studies', 'Current Affairs', 'Reasoning'],
  STATE_PSC:    ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'],
  BANKING_IBPS: ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness', 'Computer'],
  BANKING_SBI:  ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness', 'Computer'],
  RAILWAYS_ALP: ['Quantitative Aptitude', 'Reasoning', 'General Science', 'Technical'],
  TCS_NQT:      ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding', 'DSA'],
  TCS_DIGITAL:  ['DSA', 'Coding', 'System Design'],
  INFOSYS:      ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding'],
  ACCENTURE:    ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding'],
  WIPRO:        ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding'],
  COGNIZANT:    ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding'],
  HCL:          ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding'],
  CAPGEMINI:    ['Quantitative Aptitude', 'Reasoning', 'Verbal', 'Coding'],
  ZOHO:         ['Quantitative Aptitude', 'Reasoning', 'Coding', 'DSA'],
  AMAZON:       ['DSA', 'System Design', 'Coding', 'Problem Solving'],
  GOOGLE:       ['DSA', 'System Design', 'Coding', 'Problem Solving'],
  MICROSOFT:    ['DSA', 'System Design', 'Coding', 'Problem Solving'],
  GATE_CS:                 ['DSA', 'DBMS', 'OS', 'Networks', 'TOC', 'Algorithms'],
  PLACEMENT_DSA:           ['Arrays', 'Linked List', 'Trees', 'Graphs', 'DP', 'Sorting'],
  COMPETITIVE_PROGRAMMING: ['Algorithms', 'Data Structures', 'Math', 'Graph Theory'],
  GENERAL:      ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness', 'Coding', 'DSA'],
}

// ── Sub-Topics Map ────────────────────────────────────────────────────────────

const SUB_TOPICS = {
  // ── Aptitude / Math ──
  'Quantitative Aptitude': [
    'Number System', 'HCF & LCM', 'Simplification', 'Percentage',
    'Profit & Loss', 'Ratio & Proportion', 'Average', 'Mixtures & Alligation',
    'Time & Work', 'Pipes & Cisterns', 'Time, Speed & Distance',
    'Trains', 'Boats & Streams', 'Simple Interest', 'Compound Interest',
    'Mensuration', 'Geometry', 'Trigonometry', 'Algebra', 'Data Interpretation',
  ],

  // ── Reasoning ──
  'Reasoning': [
    'Blood Relations', 'Syllogism', 'Coding-Decoding', 'Direction Sense',
    'Seating Arrangement', 'Puzzles', 'Analogy', 'Classification',
    'Series Completion', 'Statement & Conclusion', 'Statement & Assumption',
    'Input-Output', 'Data Sufficiency', 'Inequalities', 'Order & Ranking',
    'Venn Diagrams', 'Mirror & Water Image', 'Cubes & Dice', 'Calendar',
  ],

  // ── English ──
  'English': [
    'Reading Comprehension', 'Sentence Correction', 'Fill in the Blanks',
    'Para Jumbles', 'Cloze Test', 'Error Spotting', 'Synonyms & Antonyms',
    'Idioms & Phrases', 'One Word Substitution', 'Active & Passive Voice',
    'Direct & Indirect Speech', 'Vocabulary', 'Spelling Errors',
  ],

  // ── Verbal (placement) ──
  'Verbal': [
    'Reading Comprehension', 'Sentence Correction', 'Fill in the Blanks',
    'Para Jumbles', 'Synonyms & Antonyms', 'Idioms & Phrases',
    'One Word Substitution', 'Error Spotting', 'Vocabulary',
  ],

  // ── General Awareness ──
  'General Awareness': [
    'Current Affairs', 'Static GK', 'History', 'Geography',
    'Indian Polity', 'Indian Economy', 'Science & Technology',
    'Sports', 'Awards & Honours', 'Important Days', 'Books & Authors',
    'National & International Organizations',
  ],

  // ── General Science ──
  'General Science': [
    'Physics', 'Chemistry', 'Biology', 'Environmental Science',
    'Computer Basics', 'Science & Technology Current Affairs',
  ],

  // ── Computer (Banking) ──
  'Computer': [
    'Computer Fundamentals', 'MS Office', 'Internet & Networking',
    'Database Basics', 'Operating System Basics', 'Cyber Security',
    'Computer Abbreviations', 'Number System',
  ],

  // ── General Studies (UPSC) ──
  'General Studies': [
    'History', 'Geography', 'Indian Polity & Governance',
    'Indian Economy', 'Environment & Ecology', 'Science & Technology',
    'Social Issues', 'International Relations',
  ],

  'Current Affairs': [
    'National Affairs', 'International Affairs', 'Economy & Finance',
    'Science & Technology', 'Sports', 'Awards & Honours',
    'Environment & Climate', 'Defence & Security',
  ],

  'History': [
    'Ancient India', 'Medieval India', 'Modern India',
    'World History', 'Art & Culture',
  ],

  'Geography': [
    'Physical Geography', 'Indian Geography', 'World Geography',
    'Economic Geography', 'Map-Based Questions',
  ],

  'Polity': [
    'Constitution of India', 'Fundamental Rights & Duties',
    'Parliament & Legislature', 'Executive', 'Judiciary',
    'Local Government', 'Elections', 'Constitutional Amendments',
  ],

  'Economy': [
    'Indian Economy Basics', 'National Income', 'Banking & Finance',
    'Budget & Taxation', 'International Trade', 'Agriculture',
    'Industry & Services', 'Government Schemes',
  ],

  // ── Technical (RRB JE / ALP) ──
  'Technical': [
    'Engineering Mechanics', 'Electrical Basics', 'Electronics Basics',
    'Civil Engineering Basics', 'Mechanical Basics', 'Computer Science Basics',
  ],

  // ── DSA ──
  'DSA': [
    'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue',
    'Hashing', 'Binary Search', 'Sorting Algorithms',
    'Recursion & Backtracking', 'Trees', 'Binary Search Tree',
    'Heaps', 'Graphs', 'BFS & DFS', 'Dynamic Programming',
    'Greedy Algorithms', 'Divide & Conquer', 'Bit Manipulation',
    'Sliding Window', 'Two Pointers',
  ],

  'Coding': [
    'Basic Programming', 'Pattern Programs', 'Number Programs',
    'String Manipulation', 'Array Problems', 'Math Problems',
    'Recursion', 'File Handling',
  ],

  'System Design': [
    'Low-Level Design', 'High-Level Design', 'Design Patterns',
    'Database Design', 'Caching', 'Load Balancing',
    'Microservices', 'API Design', 'Scalability',
  ],

  'Problem Solving': [
    'Logical Puzzles', 'Brain Teasers', 'Estimation Problems',
    'Case Studies', 'Algorithmic Thinking',
  ],

  // ── GATE CS Subjects ──
  'DBMS': [
    'ER Model', 'Relational Model', 'SQL', 'Normalization',
    'Transactions & Concurrency', 'Indexing & Hashing', 'Query Processing',
  ],
  'OS': [
    'Process Management', 'Threads', 'CPU Scheduling', 'Deadlock',
    'Memory Management', 'Virtual Memory', 'File Systems', 'I/O Systems',
  ],
  'Networks': [
    'OSI Model', 'TCP/IP', 'Data Link Layer', 'Network Layer',
    'Transport Layer', 'Application Layer', 'DNS', 'HTTP', 'Security',
  ],
  'TOC': [
    'Finite Automata', 'Regular Expressions', 'Context Free Grammar',
    'Pushdown Automata', 'Turing Machine', 'Decidability & Complexity',
  ],
  'Algorithms': [
    'Time & Space Complexity', 'Sorting', 'Searching',
    'Graph Algorithms', 'Dynamic Programming', 'Greedy', 'Divide & Conquer',
    'NP-Completeness',
  ],

  // ── Placement DSA sub-topics (same as DSA but for this subject key) ──
  'Arrays':       ['1D Array Problems', '2D Matrix', 'Prefix Sum', 'Sliding Window', 'Two Pointers', 'Kadane\'s Algorithm'],
  'Linked List':  ['Singly Linked List', 'Doubly Linked List', 'Circular Linked List', 'Fast & Slow Pointers', 'Reversal Problems'],
  'Trees':        ['Binary Tree', 'BST', 'AVL Tree', 'Segment Tree', 'Tree Traversals', 'LCA'],
  'Graphs':       ['Graph Representation', 'BFS', 'DFS', 'Shortest Path', 'Minimum Spanning Tree', 'Topological Sort', 'Union-Find'],
  'DP':           ['1D DP', '2D DP', 'Knapsack', 'LCS', 'LIS', 'Matrix Chain Multiplication', 'Bitmask DP'],
  'Sorting':      ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Heap Sort', 'Counting Sort'],

  // ── Competitive Programming ──
  'Data Structures': ['Segment Tree', 'Fenwick Tree', 'Trie', 'Sparse Table', 'Disjoint Set Union'],
  'Math':            ['Number Theory', 'Combinatorics', 'Modular Arithmetic', 'Matrix Exponentiation', 'Game Theory'],
  'Graph Theory':    ['Shortest Path', 'Max Flow', 'Bipartite Matching', 'Strongly Connected Components', 'Euler & Hamiltonian Path'],
}

// ── Practice Mode Types ───────────────────────────────────────────────────────

const PRACTICE_MODES = [
  {
    id: 'topic',
    label: 'Topic Wise',
    icon: '📚',
    desc: 'Practice one topic deeply. No timer. Instant feedback.',
    color: '#4ecdc4',
  },
  {
    id: 'quick',
    label: 'Quick Quiz',
    icon: '⚡',
    desc: '10-20 questions with timer. Based on your weak areas.',
    color: '#f5c842',
  },
]

// ── Main Component ────────────────────────────────────────────────────────────

function PracticePage() {
  const router = useRouter()
  const { user } = useAuth()

  const [selectedCategory,  setSelectedCategory]  = useState(null)
  const [selectedExam,      setSelectedExam]      = useState(null)
  const [selectedSubject,   setSelectedSubject]   = useState(null)
  const [selectedSubTopics, setSelectedSubTopics] = useState([])   // ← NEW (multi-select)
  const [selectedMode,      setSelectedMode]      = useState(null)
  const [questionCount,     setQuestionCount]     = useState(10)

  const examList     = selectedCategory ? EXAM_TYPES[selectedCategory.id] || [] : []
  const subjectList  = selectedExam     ? SUBJECTS[selectedExam.id]        || [] : []
  const subTopicList = selectedSubject  ? SUB_TOPICS[selectedSubject]      || [] : []

  const allTopicsSelected = selectedSubTopics.includes('__ALL__')

  // canStart: at least one sub-topic (or All Topics) must be chosen
  const canStart = selectedCategory && selectedExam && selectedSubject &&
                   selectedSubTopics.length > 0 && selectedMode

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat)
    setSelectedExam(null)
    setSelectedSubject(null)
    setSelectedSubTopics([])
    setSelectedMode(null)
  }

  const handleExamSelect = (exam) => {
    setSelectedExam(exam)
    setSelectedSubject(null)
    setSelectedSubTopics([])
    setSelectedMode(null)
  }

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject)
    setSelectedSubTopics([])
    setSelectedMode(null)
  }

  const handleAllTopics = () => {
    if (allTopicsSelected) {
      // deselect All Topics
      setSelectedSubTopics([])
    } else {
      setSelectedSubTopics(['__ALL__'])
    }
  }

  const handleSubTopicToggle = (topic) => {
    setSelectedSubTopics(prev => {
      // If "All Topics" was active, deselect it and start fresh with this topic
      const base = prev.filter(t => t !== '__ALL__')
      if (base.includes(topic)) {
        return base.filter(t => t !== topic)
      } else {
        return [...base, topic]
      }
    })
  }

  const handleStart = () => {
    const subTopicsParam = allTopicsSelected
      ? 'ALL'
      : selectedSubTopics.join(',')

    router.push({
      pathname: '/quiz/session',
      query: {
        category:  selectedCategory.id,
        exam:      selectedExam.id,
        subject:   selectedSubject,
        subTopics: subTopicsParam,
        mode:      selectedMode,
        count:     questionCount,
      }
    })
  }

  // ── Sub-topic summary label ───────────────────────────────────────────────
  const subTopicsSummary = allTopicsSelected
    ? 'All Topics'
    : selectedSubTopics.length === 1
      ? selectedSubTopics[0]
      : `${selectedSubTopics.length} topics`

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .page {
          min-height: 100vh;
          background: #06090f;
          color: #f0f4ff;
          font-family: 'DM Sans', sans-serif;
        }

        .bg {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(78,205,196,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(78,205,196,.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        .container {
          position: relative; z-index: 1;
          max-width: 720px; margin: 0 auto;
          padding: 24px 16px 60px;
        }

        /* ── Header ── */
        .header {
          display: flex; align-items: center;
          justify-content: space-between; margin-bottom: 32px;
        }
        .back-btn {
          width: 38px; height: 38px; border-radius: 10px;
          background: #0d1117; border: 1px solid #1e293b;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #94a3b8; font-size: 16px;
          transition: all .2s;
        }
        .back-btn:hover { border-color: #4ecdc4; color: #4ecdc4; }
        .logo {
          font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 700;
          display: flex; align-items: center; gap: 8px;
        }
        .logo-mark {
          width: 32px; height: 32px; border-radius: 8px;
          background: #2563eb; display: flex; align-items: center;
          justify-content: center; font-size: 13px; font-weight: 800; color: #fff;
        }
        .blue { color: #60a5fa; }
        .orange { color: #fb923c; }
        .user-chip {
          background: #0d1117; border: 1px solid #1e293b;
          border-radius: 99px; padding: 6px 12px;
          font-size: 13px; color: #94a3b8;
          display: flex; align-items: center; gap: 6px;
        }
        .level-badge {
          background: rgba(245,200,66,.15); color: #f5c842;
          border-radius: 99px; padding: 2px 8px;
          font-size: 11px; font-weight: 700;
        }

        /* ── Page Title ── */
        .page-title {
          font-family: 'Sora', sans-serif;
          font-size: 1.6rem; font-weight: 800;
          margin-bottom: 6px;
        }
        .page-sub {
          font-size: 14px; color: #64748b; margin-bottom: 32px;
        }

        /* ── Section ── */
        .section { margin-bottom: 28px; }
        .section-label {
          font-size: 11px; font-weight: 700; color: #4ecdc4;
          text-transform: uppercase; letter-spacing: .08em;
          margin-bottom: 12px;
          display: flex; align-items: center; gap: 8px;
        }
        .section-label::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg, rgba(78,205,196,.3), transparent);
        }

        /* ── Category Cards ── */
        .category-grid {
          display: flex; gap: 10px; flex-wrap: wrap;
        }
        .cat-card {
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 14px; padding: 14px 18px;
          cursor: pointer; transition: all .2s;
          display: flex; align-items: center; gap: 10px;
          flex: 1; min-width: 130px;
        }
        .cat-card:hover { border-color: #4ecdc4; background: rgba(78,205,196,.05); }
        .cat-card.active {
          border-color: #4ecdc4 !important;
          background: rgba(78,205,196,.08) !important;
        }
        .cat-icon { font-size: 1.4rem; }
        .cat-label {
          font-family: 'Sora', sans-serif;
          font-size: .85rem; font-weight: 700;
          margin-bottom: 2px;
        }
        .cat-desc { font-size: .72rem; color: #64748b; }

        /* ── Exam Pills ── */
        .pills-wrap {
          display: flex; flex-wrap: wrap; gap: 8px;
          animation: fadeUp .3s ease;
        }
        .pill {
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 99px; padding: 8px 16px;
          font-size: .82rem; font-weight: 600;
          cursor: pointer; transition: all .2s; color: #94a3b8;
        }
        .pill:hover { border-color: #f5c842; color: #f5c842; }
        .pill.active {
          border-color: #f5c842 !important;
          background: rgba(245,200,66,.1) !important;
          color: #f5c842 !important;
        }

        /* ── Subject Grid ── */
        .subject-grid {
          display: flex; flex-wrap: wrap; gap: 8px;
          animation: fadeUp .3s ease;
        }
        .subject-btn {
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 10px; padding: 10px 16px;
          font-size: .82rem; font-weight: 600;
          cursor: pointer; transition: all .2s; color: #94a3b8;
        }
        .subject-btn:hover { border-color: #ff6b6b; color: #ff6b6b; }
        .subject-btn.active {
          border-color: #ff6b6b !important;
          background: rgba(255,107,107,.08) !important;
          color: #ff6b6b !important;
        }

        /* ── Sub-Topic Section ── */
        .subtopic-header {
          display: flex; align-items: center;
          justify-content: space-between; margin-bottom: 12px;
        }
        .all-topics-btn {
          background: rgba(99,102,241,.12);
          border: 1.5px solid rgba(99,102,241,.4);
          border-radius: 99px; padding: 6px 16px;
          font-size: .78rem; font-weight: 700;
          cursor: pointer; transition: all .2s;
          color: #818cf8;
          white-space: nowrap;
        }
        .all-topics-btn:hover {
          background: rgba(99,102,241,.2);
          border-color: #818cf8;
        }
        .all-topics-btn.active {
          background: rgba(99,102,241,.22) !important;
          border-color: #818cf8 !important;
          color: #a5b4fc !important;
          box-shadow: 0 0 0 2px rgba(99,102,241,.2);
        }

        .subtopic-grid {
          display: flex; flex-wrap: wrap; gap: 8px;
          animation: fadeUp .3s ease;
        }
        .subtopic-btn {
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 10px; padding: 8px 14px;
          font-size: .78rem; font-weight: 600;
          cursor: pointer; transition: all .2s; color: #94a3b8;
          display: flex; align-items: center; gap: 6px;
        }
        .subtopic-btn:hover {
          border-color: #818cf8;
          color: #818cf8;
          background: rgba(99,102,241,.05);
        }
        .subtopic-btn.active {
          border-color: #818cf8 !important;
          background: rgba(99,102,241,.1) !important;
          color: #a5b4fc !important;
        }
        .subtopic-check {
          width: 14px; height: 14px;
          border-radius: 4px;
          border: 1.5px solid currentColor;
          display: flex; align-items: center; justify-content: center;
          font-size: 9px; flex-shrink: 0;
        }
        .selected-count-badge {
          display: inline-flex; align-items: center;
          background: rgba(99,102,241,.15);
          border: 1px solid rgba(99,102,241,.3);
          border-radius: 99px; padding: 2px 10px;
          font-size: 11px; font-weight: 700; color: #818cf8;
          margin-left: 8px;
        }

        /* ── Mode Cards ── */
        .mode-grid {
          display: flex; gap: 12px;
          animation: fadeUp .3s ease;
        }
        .mode-card {
          flex: 1; background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 16px; padding: 20px 16px;
          cursor: pointer; transition: all .2s; text-align: center;
        }
        .mode-card:hover { transform: translateY(-2px); }
        .mode-card.active { transform: translateY(-2px); }
        .mode-icon { font-size: 2rem; margin-bottom: 10px; }
        .mode-label {
          font-family: 'Sora', sans-serif;
          font-size: .95rem; font-weight: 700;
          margin-bottom: 6px;
        }
        .mode-desc { font-size: .75rem; color: #64748b; line-height: 1.5; }

        /* ── Count Selector ── */
        .count-row {
          display: flex; gap: 10px;
          animation: fadeUp .3s ease;
        }
        .count-btn {
          flex: 1; padding: 12px;
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 10px; font-size: .9rem; font-weight: 700;
          cursor: pointer; transition: all .2s; color: #94a3b8;
          text-align: center;
        }
        .count-btn:hover { border-color: #4ecdc4; color: #4ecdc4; }
        .count-btn.active {
          border-color: #4ecdc4 !important;
          background: rgba(78,205,196,.1) !important;
          color: #4ecdc4 !important;
        }

        /* ── Summary Card ── */
        .summary-card {
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 16px; padding: 18px 20px;
          margin-bottom: 16px;
          display: flex; flex-wrap: wrap; gap: 12px;
          animation: fadeUp .3s ease;
        }
        .summary-item {
          display: flex; flex-direction: column; gap: 2px;
        }
        .summary-key { font-size: .7rem; color: #475569; text-transform: uppercase; letter-spacing: .05em; }
        .summary-val { font-size: .9rem; font-weight: 700; color: #f0f4ff; }

        /* ── Start Button ── */
        .start-btn {
          width: 100%; padding: 18px;
          background: linear-gradient(135deg, #4ecdc4, #38b5ac);
          color: #000; border: none; border-radius: 16px;
          font-family: 'Sora', sans-serif;
          font-size: 1rem; font-weight: 800;
          cursor: pointer; transition: all .2s;
          letter-spacing: .03em;
          animation: fadeUp .3s ease;
        }
        .start-btn:hover { filter: brightness(1.1); transform: translateY(-2px); }
        .start-btn:disabled {
          background: #1e293b; color: #475569;
          cursor: not-allowed; transform: none; filter: none;
        }

        /* ── Divider ── */
        .divider {
          height: 1px; background: #1e293b;
          margin: 4px 0 24px;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 480px) {
          .category-grid { flex-direction: column; }
          .mode-grid { flex-direction: column; }
          .cat-card { min-width: unset; }
        }
      `}</style>

      <div className="page">
        <div className="bg" />
        <div className="container">

          {/* Header */}
          <div className="header">
            <div className="back-btn" onClick={() => router.back()}>←</div>
            <div className="logo">
              <div className="logo-mark">BB</div>
              <span className="blue">Brain</span>
              <span className="orange">Blitz</span>
            </div>
            <div className="user-chip">
              👤 {user?.name?.split(' ')[0]}
              <span className="level-badge">Lv {user?.level || 1}</span>
            </div>
          </div>

          {/* Title */}
          <div className="page-title">🎯 Practice Mode</div>
          <div className="page-sub">Select your category and start practicing</div>

          {/* ── Step 1 — Category ── */}
          <div className="section">
            <div className="section-label">Step 1 — Choose Category</div>
            <div className="category-grid">
              {CATEGORIES.map(cat => (
                <div
                  key={cat.id}
                  className={`cat-card ${selectedCategory?.id === cat.id ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(cat)}
                  style={selectedCategory?.id === cat.id ? { borderColor: cat.color || '#4ecdc4' } : {}}
                >
                  <div className="cat-icon">{cat.icon}</div>
                  <div>
                    <div className="cat-label">{cat.label}</div>
                    <div className="cat-desc">{cat.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Step 2 — Exam Type ── */}
          {selectedCategory && examList.length > 0 && (
            <div className="section">
              <div className="section-label">Step 2 — Choose Exam / Company</div>
              <div className="pills-wrap">
                {examList.map(exam => (
                  <div
                    key={exam.id}
                    className={`pill ${selectedExam?.id === exam.id ? 'active' : ''}`}
                    onClick={() => handleExamSelect(exam)}
                  >
                    {exam.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 3 — Subject ── */}
          {selectedExam && subjectList.length > 0 && (
            <div className="section">
              <div className="section-label">Step 3 — Choose Subject</div>
              <div className="subject-grid">
                {subjectList.map(subject => (
                  <div
                    key={subject}
                    className={`subject-btn ${selectedSubject === subject ? 'active' : ''}`}
                    onClick={() => handleSubjectSelect(subject)}
                  >
                    {subject}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 4 — Sub-Topics (NEW) ── */}
          {selectedSubject && subTopicList.length > 0 && (
            <div className="section">
              <div className="subtopic-header">
                <div className="section-label" style={{ margin: 0, flex: 1 }}>
                  Step 4 — Choose Sub-Topics
                  {!allTopicsSelected && selectedSubTopics.length > 0 && (
                    <span className="selected-count-badge">
                      {selectedSubTopics.length} selected
                    </span>
                  )}
                </div>
                <button
                  className={`all-topics-btn ${allTopicsSelected ? 'active' : ''}`}
                  onClick={handleAllTopics}
                >
                  {allTopicsSelected ? '✓ All Topics' : '⭐ All Topics'}
                </button>
              </div>

              <div className="subtopic-grid" style={{ marginTop: 12 }}>
                {subTopicList.map(topic => {
                  const isActive = !allTopicsSelected && selectedSubTopics.includes(topic)
                  return (
                    <div
                      key={topic}
                      className={`subtopic-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handleSubTopicToggle(topic)}
                      style={allTopicsSelected ? { opacity: 0.4, pointerEvents: 'none' } : {}}
                    >
                      <div className="subtopic-check">
                        {isActive && '✓'}
                      </div>
                      {topic}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── Step 5 — Practice Mode ── */}
          {selectedSubTopics.length > 0 && (
            <div className="section">
              <div className="section-label">Step 5 — Choose Practice Mode</div>
              <div className="mode-grid">
                {PRACTICE_MODES.map(mode => (
                  <div
                    key={mode.id}
                    className={`mode-card ${selectedMode === mode.id ? 'active' : ''}`}
                    onClick={() => setSelectedMode(mode.id)}
                    style={selectedMode === mode.id ? {
                      borderColor: mode.color,
                      background: `${mode.color}10`
                    } : {}}
                  >
                    <div className="mode-icon">{mode.icon}</div>
                    <div className="mode-label" style={selectedMode === mode.id ? { color: mode.color } : {}}>
                      {mode.label}
                    </div>
                    <div className="mode-desc">{mode.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 6 — Question Count ── */}
          {selectedMode && (
            <div className="section">
              <div className="section-label">Step 6 — Number of Questions</div>
              <div className="count-row">
                {[10, 15, 20, 25].map(n => (
                  <div
                    key={n}
                    className={`count-btn ${questionCount === n ? 'active' : ''}`}
                    onClick={() => setQuestionCount(n)}
                  >
                    {n}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Summary + Start ── */}
          {canStart && (
            <>
              <div className="divider" />

              <div className="summary-card">
                <div className="summary-item">
                  <span className="summary-key">Category</span>
                  <span className="summary-val">{selectedCategory.label}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-key">Exam</span>
                  <span className="summary-val">{selectedExam.label}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-key">Subject</span>
                  <span className="summary-val">{selectedSubject}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-key">Sub-Topics</span>
                  <span className="summary-val">{subTopicsSummary}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-key">Mode</span>
                  <span className="summary-val">
                    {PRACTICE_MODES.find(m => m.id === selectedMode)?.label}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-key">Questions</span>
                  <span className="summary-val">{questionCount}</span>
                </div>
              </div>

              <button className="start-btn" onClick={handleStart}>
                🚀 Start Practice
              </button>
            </>
          )}

        </div>
      </div>
    </>
  )
}

export default function PracticePageWrapper() {
  return (
    <ProtectedRoute>
      <PracticePage />
    </ProtectedRoute>
  )
}