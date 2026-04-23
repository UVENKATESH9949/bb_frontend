/**
 * App.jsx — Demo entry point
 *
 * Replace MOCK_DATA and SAMPLE_QUESTIONS with real API calls:
 *
 *   useEffect(() => {
 *     fetch(`/api/mocks/${mockId}`)
 *       .then(r => r.json())
 *       .then(data => { setMock(data.mock); setQuestions(data.questions) })
 *   }, [mockId])
 */

import { useState, useEffect } from 'react'
import QuizPage from './QuizPage'  // adjust path as needed

// ── Mock metadata (from your Spring Boot: GET /api/mocks/{id}) ──
const MOCK_DATA = {
  id: 1,
  title: 'BrainBlitz Full Mock #1',
  description: 'Covers Aptitude, Java, Verbal and Data Interpretation.',
  durationMinutes: 15,
}

// ── Sample questions demonstrating all major types ──
// In production: fetch from GET /api/mocks/{id}/questions
const SAMPLE_QUESTIONS = [
  // ── MCQ ──
  {
    id: 'q1', type: 'mcq',
    difficulty: 'Medium', subject: 'Aptitude', topic: 'Number System',
    marks: 4, negativeMarks: 1,
    questionText: 'A number when divided by 6 leaves remainder 3, and when divided by 8 leaves remainder 5. What is the smallest such positive number?',
    hint: 'Think: LCM of 6 and 8 is 48.',
    explanation: 'LCM(6,8) = 48. Required = 48 − 3 = 45. Check: 45÷6 = 7R3 ✓, 45÷8 = 5R5 ✓',
    options: [
      { optionText: '21',  isCorrect: false },
      { optionText: '45',  isCorrect: true  },
      { optionText: '51',  isCorrect: false },
      { optionText: '69',  isCorrect: false },
    ],
  },

  // ── TRUE/FALSE ──
  {
    id: 'q2', type: 'true_false',
    difficulty: 'Easy', subject: 'Java', topic: 'Core Java',
    marks: 2, negativeMarks: 0,
    questionText: 'In Java, the String class is immutable — once created, its value cannot be changed.',
    explanation: 'String is immutable in Java. Any modification creates a new String object.',
    correctOptions: [0],  // 0 = True
  },

  // ── MULTI CORRECT ──
  {
    id: 'q3', type: 'multi_correct',
    difficulty: 'Hard', subject: 'Java', topic: 'OOP',
    marks: 4, negativeMarks: 0,
    questionText: 'Which of the following statements about Java interfaces are correct? (Select ALL that apply)',
    explanation: 'Interfaces can have default/static methods (Java 8+). A class can implement multiple interfaces. Interface variables are implicitly public static final.',
    options: [
      { optionText: 'An interface can have default method implementations', isCorrect: true  },
      { optionText: 'An interface can be instantiated directly using new',  isCorrect: false },
      { optionText: 'A class can implement multiple interfaces',             isCorrect: true  },
      { optionText: 'Interface variables are implicitly public, static, and final', isCorrect: true },
    ],
  },

  // ── FILL BLANK ──
  {
    id: 'q4', type: 'fill_blank',
    difficulty: 'Medium', subject: 'Aptitude', topic: 'Time & Work',
    marks: 3, negativeMarks: 1,
    questionText: 'A can do a job in 12 days and B can do it in 18 days. Working together, they complete the job in _____ days.',
    explanation: 'Combined rate = 1/12 + 1/18 = 5/36 per day. Days = 36/5 = 7.2 days',
    fillBlankAnswers: [
      { correctAnswer: '7.2', blankHint: 'Decimal answer ok', caseSensitive: false },
    ],
  },

  // ── SENTENCE ARRANGEMENT ──
  {
    id: 'q5', type: 'sentence_arrangement',
    difficulty: 'Medium', subject: 'Verbal', topic: 'Para Jumble',
    marks: 4, negativeMarks: 1,
    questionText: 'Arrange the following sentences in a logical and coherent order:',
    explanation: 'The correct flow is: Problem identified → Research conducted → Solution found → Result announced.',
    segments: [
      'Scientists identified a gap in renewable energy storage.',
      'Extensive research was conducted over three years.',
      'A breakthrough in battery technology was discovered.',
      'The result was announced at the global energy summit.',
    ],
    correctOrder: 'ABCD',
  },

  // ── CODE OUTPUT ──
  {
    id: 'q6', type: 'code_output',
    difficulty: 'Medium', subject: 'Java', topic: 'Core Java',
    marks: 4, negativeMarks: 1,
    questionText: 'What will be the output of the following Java code?',
    explanation: 'x > 5 is true (x=10), so result = "big". x/2 = 5 (int division). Output: big5.',
    codeSnippetQuestion: {
      programmingLanguage: 'JAVA',
      codeSnippet: `int x = 10;
String result = (x > 5) ? "big" : "small";
System.out.println(result + (x / 2));`,
    },
    options: [
      { optionText: 'small5',          isCorrect: false },
      { optionText: 'big5',            isCorrect: true  },
      { optionText: 'big10',           isCorrect: false },
      { optionText: 'Compilation error', isCorrect: false },
    ],
  },

  // ── CODE FILL ──
  {
    id: 'q7', type: 'code_fill',
    difficulty: 'Hard', subject: 'Python', topic: 'Functions',
    marks: 4, negativeMarks: 1,
    questionText: 'Fill in the blank to complete the recursive factorial function:',
    explanation: 'The base case is n == 0 or n == 1 returning 1. Recursive case: n * factorial(n-1).',
    codeSnippetQuestion: {
      programmingLanguage: 'PYTHON',
      codeSnippet: `def factorial(n):
    if n == 0:
        return 1
    return ______`,
      acceptedAnswersJson: JSON.stringify(['n * factorial(n-1)', 'n*factorial(n-1)', 'factorial(n-1)*n']),
      blankLineNumber: 4,
    },
  },

  // ── TABLE DI ──
  {
    id: 'q8', type: 'table_di',
    difficulty: 'Hard', subject: 'DI', topic: 'Data Interpretation',
    marks: 4, negativeMarks: 1,
    questionText: 'Based on the table, which company had the highest revenue growth from Q1 to Q2?',
    explanation: 'TCS: 120→140 = +16.7%. Infosys: 95→108 = +13.7%. Wipro: 78→85 = +9.0%. TCS had the highest growth.',
    tableDataJson: JSON.stringify({
      title: 'IT Company Revenue (₹ Crore)',
      headers: ['Company', 'Q1 2024', 'Q2 2024', 'Q3 2024'],
      rows: [
        ['TCS',     '120', '140', '155'],
        ['Infosys', '95',  '108', '118'],
        ['Wipro',   '78',  '85',  '91'],
        ['HCL',     '62',  '71',  '80'],
      ],
    }),
    options: [
      { optionText: 'Infosys', isCorrect: false },
      { optionText: 'TCS',     isCorrect: true  },
      { optionText: 'Wipro',   isCorrect: false },
      { optionText: 'HCL',     isCorrect: false },
    ],
  },

  // ── READING COMPREHENSION ──
  {
    id: 'q9', type: 'reading_comprehension',
    difficulty: 'Medium', subject: 'Verbal', topic: 'Reading Comprehension',
    marks: 3, negativeMarks: 1,
    passageText: `Artificial intelligence is rapidly transforming industries across the globe. From healthcare diagnostics to financial fraud detection, AI systems are demonstrating capabilities that were once considered exclusively human. However, experts caution that AI should be seen as a tool to augment human intelligence, not replace it. The key challenge ahead lies not in developing smarter algorithms, but in ensuring these systems are ethical, transparent, and accountable.`,
    questionText: 'According to the passage, what is described as the key challenge ahead for AI?',
    explanation: 'The passage explicitly states: "The key challenge ahead lies not in developing smarter algorithms, but in ensuring these systems are ethical, transparent, and accountable."',
    options: [
      { optionText: 'Building AI that can replace human workers',              isCorrect: false },
      { optionText: 'Developing faster and more intelligent algorithms',       isCorrect: false },
      { optionText: 'Making AI systems ethical, transparent, and accountable', isCorrect: true  },
      { optionText: 'Reducing the cost of AI implementation in industries',    isCorrect: false },
    ],
  },

  // ── CLOZE TEST ──
  {
    id: 'q10', type: 'cloze_test',
    difficulty: 'Medium', subject: 'Verbal', topic: 'Cloze Test',
    marks: 4, negativeMarks: 1,
    questionText: 'Fill in the blanks with the most appropriate words:',
    passageText: 'The _____ of renewable energy has grown significantly over the past decade. Solar and wind power now _____ a major share of electricity generation in many countries.',
    fillBlankAnswers: [
      { correctAnswer: 'adoption', blankHint: 'noun', caseSensitive: false },
      { correctAnswer: 'comprise', blankHint: 'verb', caseSensitive: false },
    ],
    explanation: '"Adoption" (noun, the act of adopting something new) and "comprise" (verb, to make up/constitute) fit best in context.',
  },
]

export default function App() {
  const [mock, setMock]           = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    // ── REPLACE THIS with real API call ──
    // Example:
    // fetch(`/api/mocks/${mockId}`)
    //   .then(r => r.json())
    //   .then(data => {
    //     setMock(data)
    //     return fetch(`/api/mocks/${mockId}/questions`)
    //   })
    //   .then(r => r.json())
    //   .then(data => { setQuestions(data); setLoading(false) })

    // Demo: use sample data
    setTimeout(() => {
      setMock(MOCK_DATA)
      setQuestions(SAMPLE_QUESTIONS)
      setLoading(false)
    }, 400)
  }, [])

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)', flexDirection: 'column', gap: 16,
      }}>
        <div style={{ fontSize: 32, animation: 'pulse 1.2s infinite' }}>⚡</div>
        <div style={{ color: 'var(--muted)', fontSize: 14 }}>Loading quiz...</div>
      </div>
    )
  }

  return (
    <QuizPage
      mock={mock}
      questions={questions}
      onHome={() => window.location.href = '/'}
      onComplete={(result) => {
        // Optional: POST result to backend
        // fetch('/api/quiz-attempts', { method: 'POST', body: JSON.stringify(result) })
        console.log('Quiz completed:', result)
      }}
    />
  )
}
