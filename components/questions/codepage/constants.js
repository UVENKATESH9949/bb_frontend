// ── Language config ──
export const LANGUAGES = [
  { value: 'python',     label: 'Python 3',   monacoLang: 'python',     icon: '🐍' },
  { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript', icon: '🟨' },
  { value: 'java',       label: 'Java',       monacoLang: 'java',       icon: '☕' },
  { value: 'c',          label: 'C',          monacoLang: 'c',          icon: '⚙️' },
  { value: 'cpp',        label: 'C++',        monacoLang: 'cpp',        icon: '⚡' },
]

// ── Difficulty badge styles ──
export const DIFFICULTY_STYLE = {
  Easy:   { bg: '#00b8861a', color: '#00b886', border: '#00b88640' },
  Medium: { bg: '#ffb8001a', color: '#ffb800', border: '#ffb80040' },
  Hard:   { bg: '#ff375f1a', color: '#ff375f', border: '#ff375f40' },
  Expert: { bg: '#bf5af21a', color: '#bf5af2', border: '#bf5af240' },
}

// ── Starter code per language ──
export const STARTER = {
  python:     '# Write your solution here\n\ndef solution():\n    pass\n',
  javascript: '// Write your solution here\n\nfunction solution() {\n    \n}\n',
  java:       'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n',
  c:          '#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n',
  cpp:        '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n',
}

// ── Keyboard shortcuts list ──
export const SHORTCUTS = [
  { keys: 'Ctrl + Enter',       action: 'Run code' },
  { keys: 'Ctrl + Shift + Enter', action: 'Submit' },
  { keys: 'Ctrl + /',           action: 'Toggle comment' },
  { keys: 'Ctrl + Z',           action: 'Undo' },
  { keys: 'Ctrl + Shift + Z',   action: 'Redo' },
  { keys: 'Ctrl + D',           action: 'Duplicate line' },
  { keys: 'Alt + ↑ / ↓',        action: 'Move line up / down' },
  { keys: 'F11',                action: 'Toggle fullscreen' },
  { keys: 'Escape',             action: 'Close modal' },
]

// ── Monaco custom theme definition ──
export const BB_DARK_THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment',  foreground: '55556a', fontStyle: 'italic' },
    { token: 'keyword',  foreground: 'bf5af2' },
    { token: 'string',   foreground: '00d68f' },
    { token: 'number',   foreground: 'ffd60a' },
    { token: 'type',     foreground: '5ac8fa' },
    { token: 'function', foreground: '7c6af7' },
  ],
  colors: {
    'editor.background':              '#0a0a0f',
    'editor.foreground':              '#e8e8f0',
    'editor.lineHighlightBackground': '#1a1a2480',
    'editor.selectionBackground':     '#7c6af730',
    'editorCursor.foreground':        '#7c6af7',
    'editorLineNumber.foreground':    '#55556a',
    'editorLineNumber.activeForeground': '#8888a8',
    'editor.inactiveSelectionBackground': '#7c6af718',
    'editorIndentGuide.background':   '#2a2a3e',
    'editorBracketMatch.background':  '#7c6af730',
    'editorBracketMatch.border':      '#7c6af7',
  },
}

// ── Left tab definitions ──
export const LEFT_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'hints',       label: '✦ Hints' },
  { id: 'editorial',   label: 'Editorial' },
  { id: 'submissions', label: 'Submissions' },
  { id: 'discussion',  label: 'Discussion' },
  { id: 'notes',       label: '📝 Notes' },
]

// ── Bottom tab definitions ──
export const BOTTOM_TABS = [
  { id: 'testcases', label: 'Test Cases' },
  { id: 'results',   label: 'Results' },
  { id: 'console',   label: 'Console' },
]

// ── Mock mode tabs (hidden features) ──
export const MOCK_LEFT_TABS = [
  { id: 'description', label: 'Description' },
  // hints, editorial, submissions, discussion, notes are hidden in mock
]