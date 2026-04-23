const nowIso = new Date().toISOString()

const createOption = (text, isCorrect = false) => ({
  optionText: text,
  isCorrect,
})

export const mockDemoTest = {
  _id: 'demo-mock-test',
  title: 'BrainBlitz Mock Demo',
  description: 'Frontend-only demo mock for verifying enterprise MCQ flow and styling.',
  instructions: 'This is a local demo. Responses stay in the browser and no backend calls are made.',
  timeLimitMinutes: 20,
  totalQuestions: 6,
  attemptsAllowed: 0,
  distribution: {
    easy: 34,
    medium: 33,
    hard: 33,
    expert: 0,
  },
  sections: [],
}

export const mockDemoAttempt = {
  _id: 'demo-attempt-001',
  currentSection: 0,
  sectionAttempts: [],
  startedAt: nowIso,
  questions: [
    {
      difficulty: 'Easy',
      question: {
        _id: 'demo-q-1',
        type: 'mcq',
        question: 'Which part of the Indian Constitution is called the heart and soul of the Constitution?',
        points: 100,
        hint: 'Think about the article that protects constitutional remedies.',
        explanation: 'Dr. B.R. Ambedkar described Article 32 as the heart and soul of the Constitution.',
        options: [
          createOption('Article 14'),
          createOption('Article 19'),
          createOption('Article 21'),
          createOption('Article 32', true),
        ],
        correctOptions: [3],
      },
    },
    {
      difficulty: 'Medium',
      question: {
        _id: 'demo-q-2',
        type: 'mcq',
        question: 'If the average of five numbers is 28, what is their total?',
        points: 100,
        formulaText: 'Total = Average x Number of values',
        explanation: '28 x 5 = 140.',
        options: [
          createOption('120'),
          createOption('130'),
          createOption('140', true),
          createOption('150'),
        ],
        correctOptions: [2],
      },
    },
    {
      difficulty: 'Hard',
      question: {
        _id: 'demo-q-3',
        type: 'mcq',
        question: 'Which SQL clause is used to filter groups after aggregation?',
        points: 100,
        hint: 'It works after GROUP BY, not before it.',
        explanation: 'HAVING filters grouped records after aggregation is applied.',
        options: [
          createOption('WHERE'),
          createOption('HAVING', true),
          createOption('ORDER BY'),
          createOption('LIMIT'),
        ],
        correctOptions: [1],
      },
    },
    {
      difficulty: 'Easy',
      question: {
        _id: 'demo-q-4',
        type: 'mcq',
        question: 'Read the statement and answer the question.',
        passageText: 'A software placement test gives 1 mark for each correct answer and no negative marks. A candidate answered 42 questions and scored 34 marks.',
        points: 100,
        explanation: 'With no negative marking, score equals the number of correct answers, so 34 questions were correct.',
        options: [
          createOption('26'),
          createOption('30'),
          createOption('34', true),
          createOption('42'),
        ],
        correctOptions: [2],
      },
    },
    {
      difficulty: 'Medium',
      question: {
        _id: 'demo-q-5',
        type: 'mcq',
        question: 'Which data structure is typically used for BFS traversal of a graph?',
        points: 100,
        explanation: 'Breadth-first search explores level by level, which is naturally handled by a queue.',
        options: [
          createOption('Stack'),
          createOption('Queue', true),
          createOption('Heap'),
          createOption('HashMap'),
        ],
        correctOptions: [1],
      },
    },
    {
      difficulty: 'Hard',
      question: {
        _id: 'demo-q-6',
        type: 'mcq',
        question: 'Which of the following best describes time complexity of binary search on a sorted array?',
        points: 100,
        hint: 'The search space gets halved each step.',
        explanation: 'Binary search reduces the search range by half each iteration, giving O(log n).',
        options: [
          createOption('O(n)'),
          createOption('O(log n)', true),
          createOption('O(n log n)'),
          createOption('O(1)'),
        ],
        correctOptions: [1],
      },
    },
  ],
}
