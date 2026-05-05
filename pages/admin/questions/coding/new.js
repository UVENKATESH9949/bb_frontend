import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/router';
import styles from './codingQuestion.module.css';

// ─── Constants ────────────────────────────────────────────────────────────────

const PROGRAMMING_LANGUAGES = [
  { value: 'JAVA', label: 'Java' },
  { value: 'PYTHON', label: 'Python' },
  { value: 'CPP', label: 'C++' },
  { value: 'C', label: 'C' },
  { value: 'JAVASCRIPT', label: 'JavaScript' },
  { value: 'SQL', label: 'SQL' },
  { value: 'MYSQL', label: 'MySQL' },
];

const EXAM_CATEGORIES = [
  { value: 'GOVT_EXAM', label: 'Government Exam' },
  { value: 'SOFTWARE_PLACEMENT', label: 'Software Placement' },
  { value: 'COMPETITIVE', label: 'Competitive Programming' },
];

const EXAM_TYPES = [
  { value: 'SSC_CGL', label: 'SSC CGL', category: 'GOVT_EXAM' },
  { value: 'TCS_NQT', label: 'TCS NQT', category: 'SOFTWARE_PLACEMENT' },
  { value: 'INFOSYS', label: 'Infosys', category: 'SOFTWARE_PLACEMENT' },
  { value: 'WIPRO', label: 'Wipro', category: 'SOFTWARE_PLACEMENT' },
  { value: 'AMAZON', label: 'Amazon', category: 'SOFTWARE_PLACEMENT' },
  { value: 'GOOGLE', label: 'Google', category: 'SOFTWARE_PLACEMENT' },
];

const DIFFICULTY_LEVELS = [
  { value: 'LEVEL_1', label: 'Level 1 — Easy' },
  { value: 'LEVEL_2', label: 'Level 2 — Medium' },
  { value: 'LEVEL_3', label: 'Level 3 — Hard' },
];

const APPROACH_TYPES = ['BRUTE_FORCE', 'BETTER', 'OPTIMAL'];

const MISTAKE_TYPES = ['BOUNDARY', 'LOGIC', 'LANGUAGE', 'COMPLEXITY', 'EDGE_CASE'];

const TABS = ['Problem', 'Code', 'Approaches', 'Test Cases', 'Learning Aids'];

const COMPANY_SUGGESTIONS = [
  'Amazon', 'Google', 'Microsoft', 'TCS', 'Infosys',
  'Wipro', 'Accenture', 'Cognizant', 'HCL', 'Meta', 'Apple',
];

// ─── Initial State ────────────────────────────────────────────────────────────

const makeApproach = () => ({
  id: Date.now() + Math.random(),
  type: 'BRUTE_FORCE',
  title: '',
  ahaMessage: '',
  intuition: '',
  whenToUseThis: '',
  timeComplexity: '',
  spaceComplexity: '',
  steps: [''],
  languageNotes: {},
  codePerLanguage: {},
});

const makeMistake = () => ({
  id: Date.now() + Math.random(),
  type: 'BOUNDARY',
  description: '',
});

const makeTestCase = () => ({
  id: Date.now() + Math.random(),
  input: '',
  expectedOutput: '',
  explanation: '',
  isSample: false,
  isHidden: false,
  isEdgeCase: false,
  weightage: 1,
  displayOrder: 0,
});

const initialForm = {
  // base
  questionType: 'CODE_WRITE',
  questionText: '',
  examCategory: '',
  examType: '',
  difficultyLevel: '',
  subject: 'Programming',
  topic: '',
  language: 'ENGLISH',
  marks: 1,
  negativeMarks: 0,
  timeLimitSeconds: 0,
  // problem
  problemStatement: '',
  inputFormat: '',
  outputFormat: '',
  constraints: '',
  realWorldContext: '',
  supportedLanguages: [],
  expectedTimeComplexity: '',
  expectedSpaceComplexity: '',
  prerequisites: [],
  companyTags: [],
  // code
  starterCodeJson: {},
  solutionCodeJson: {},
  driverCodeJson: {},
  buggyCodeJson: {},
  bugDescription: '',
  // approaches
  approaches: [makeApproach()],
  // test cases
  testCases: [makeTestCase()],
  // learning aids
  hints: ['', '', ''],
  commonMistakes: [makeMistake()],
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function TabBar({ tabs, active, onChange }) {
  return (
    <div className={styles.tabBar}>
      {tabs.map((tab, i) => (
        <button
          key={tab}
          className={`${styles.tab} ${active === i ? styles.tabActive : ''}`}
          onClick={() => onChange(i)}
          type="button"
        >
          <span className={styles.tabNum}>{String(i + 1).padStart(2, '0')}</span>
          {tab}
        </button>
      ))}
    </div>
  );
}

function Field({ label, hint, required, children, wide }) {
  return (
    <div className={`${styles.field} ${wide ? styles.fieldWide : ''}`}>
      <label className={styles.label}>
        {label}
        {required && <span className={styles.req}>*</span>}
        {hint && <span className={styles.hint}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function TagInput({ values, onChange, suggestions = [] }) {
  const [input, setInput] = useState('');
  const add = (val) => {
    const v = val.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setInput('');
  };
  return (
    <div className={styles.tagInput}>
      <div className={styles.tags}>
        {values.map(v => (
          <span key={v} className={styles.tag}>
            {v}
            <button type="button" onClick={() => onChange(values.filter(x => x !== v))}>×</button>
          </span>
        ))}
        <input
          className={styles.tagInputField}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input); } }}
          placeholder="Type and press Enter..."
        />
      </div>
      {suggestions.length > 0 && (
        <div className={styles.tagSuggestions}>
          {suggestions.filter(s => !values.includes(s)).map(s => (
            <button key={s} type="button" className={styles.tagSugg} onClick={() => add(s)}>{s}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function CodeEditor({ value, onChange, placeholder, lang }) {
  return (
    <div className={styles.codeEditorWrap}>
      {lang && <div className={styles.codeLang}>{lang}</div>}
      <textarea
        className={styles.codeEditor}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || '// Write code here...'}
        spellCheck={false}
        rows={10}
      />
    </div>
  );
}

function LangCodeBlock({ label, supportedLanguages, values, onChange }) {
  const [activeLang, setActiveLang] = useState(null);
  const langs = supportedLanguages.length > 0 ? supportedLanguages : ['JAVA'];
  const current = activeLang || langs[0];
  return (
    <div className={styles.langBlock}>
      <div className={styles.langBlockLabel}>{label}</div>
      <div className={styles.langTabs}>
        {langs.map(l => (
          <button
            key={l}
            type="button"
            className={`${styles.langTab} ${current === l ? styles.langTabActive : ''}`}
            onClick={() => setActiveLang(l)}
          >{l}</button>
        ))}
      </div>
      <CodeEditor
        value={values[current]}
        onChange={v => onChange({ ...values, [current]: v })}
        lang={current}
      />
    </div>
  );
}

// ─── Tab 1: Problem ───────────────────────────────────────────────────────────

function ProblemTab({ form, onChange, questionType }) {
  const examTypesForCategory = form.examCategory
    ? EXAM_TYPES.filter(e => e.category === form.examCategory)
    : EXAM_TYPES;

  return (
    <div className={styles.tabContent}>
      <div className={styles.sectionLabel}>Base Info</div>
      <div className={styles.grid3}>
        <Field label="Exam Category" required>
          <select className={styles.select} value={form.examCategory}
            onChange={e => { onChange('examCategory', e.target.value); onChange('examType', ''); }}>
            <option value="">Select...</option>
            {EXAM_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="Exam Type" required>
          <select className={styles.select} value={form.examType}
            onChange={e => onChange('examType', e.target.value)}>
            <option value="">Select...</option>
            {examTypesForCategory.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
          </select>
        </Field>
        <Field label="Difficulty" required>
          <select className={styles.select} value={form.difficultyLevel}
            onChange={e => onChange('difficultyLevel', e.target.value)}>
            <option value="">Select...</option>
            {DIFFICULTY_LEVELS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </Field>
      </div>
      <div className={styles.grid3}>
        <Field label="Subject" required>
          <input className={styles.input} value={form.subject}
            onChange={e => onChange('subject', e.target.value)} placeholder="Programming" />
        </Field>
        <Field label="Topic" required>
          <input className={styles.input} value={form.topic}
            onChange={e => onChange('topic', e.target.value)} placeholder="Arrays, HashMaps..." />
        </Field>
        <Field label="Marks">
          <input type="number" className={styles.input} value={form.marks}
            onChange={e => onChange('marks', Number(e.target.value))} min={0} step={0.5} />
        </Field>
      </div>

      <div className={styles.divider} />
      <div className={styles.sectionLabel}>Problem Statement</div>

      <Field label="Question Title / Display Text" required wide>
        <input className={styles.input} value={form.questionText}
          onChange={e => { onChange('questionText', e.target.value); onChange('problemStatement', e.target.value); }}
          placeholder="e.g. Find duplicate numbers in a list of transactions" />
      </Field>

      <Field label="Full Problem Statement" required wide hint="Supports markdown">
        <textarea className={styles.textarea} rows={6} value={form.problemStatement}
          onChange={e => onChange('problemStatement', e.target.value)}
          placeholder="A company has N employee records. Due to a system error, some records were duplicated. Given an array of employee IDs, find all duplicates..." />
      </Field>

      <Field label="Real World Context" wide hint="Connect this algorithm to industry use cases">
        <textarea className={styles.textarea} rows={2} value={form.realWorldContext}
          onChange={e => onChange('realWorldContext', e.target.value)}
          placeholder="e.g. Duplicate removal is used in fraud detection, database deduplication, email list cleaning..." />
      </Field>

      <div className={styles.grid2}>
        <Field label="Input Format" required>
          <textarea className={styles.textarea} rows={3} value={form.inputFormat}
            onChange={e => onChange('inputFormat', e.target.value)}
            placeholder="First line: N (size of array)&#10;Second line: N space-separated integers" />
        </Field>
        <Field label="Output Format" required>
          <textarea className={styles.textarea} rows={3} value={form.outputFormat}
            onChange={e => onChange('outputFormat', e.target.value)}
            placeholder="Print all duplicate numbers, one per line" />
        </Field>
      </div>

      <Field label="Constraints" required wide>
        <textarea className={styles.textarea} rows={3} value={form.constraints}
          onChange={e => onChange('constraints', e.target.value)}
          placeholder="1 ≤ N ≤ 10^5&#10;1 ≤ arr[i] ≤ 10^9" />
      </Field>

      <div className={styles.divider} />
      <div className={styles.sectionLabel}>Languages & Complexity</div>

      <Field label="Supported Languages" required wide>
        <div className={styles.checkGrid}>
          {PROGRAMMING_LANGUAGES.map(lang => (
            <label key={lang.value} className={styles.checkLabel}>
              <input type="checkbox"
                checked={form.supportedLanguages.includes(lang.value)}
                onChange={e => {
                  const langs = form.supportedLanguages;
                  onChange('supportedLanguages', e.target.checked
                    ? [...langs, lang.value]
                    : langs.filter(l => l !== lang.value));
                }} />
              {lang.label}
            </label>
          ))}
        </div>
      </Field>

      <div className={styles.grid2}>
        <Field label="Expected Time Complexity" hint="e.g. O(n)">
          <input className={styles.input} value={form.expectedTimeComplexity}
            onChange={e => onChange('expectedTimeComplexity', e.target.value)}
            placeholder="O(n log n)" />
        </Field>
        <Field label="Expected Space Complexity" hint="e.g. O(1)">
          <input className={styles.input} value={form.expectedSpaceComplexity}
            onChange={e => onChange('expectedSpaceComplexity', e.target.value)}
            placeholder="O(n)" />
        </Field>
      </div>

      <div className={styles.divider} />
      <div className={styles.sectionLabel}>Tags</div>

      <Field label="Prerequisite Concepts" wide hint="What should student know before attempting?">
        <TagInput values={form.prerequisites}
          onChange={v => onChange('prerequisites', v)} />
      </Field>

      <Field label="Company Tags" wide hint="Which companies ask this pattern? (Free for all students)">
        <TagInput values={form.companyTags}
          onChange={v => onChange('companyTags', v)}
          suggestions={COMPANY_SUGGESTIONS} />
      </Field>
    </div>
  );
}

// ─── Tab 2: Code ─────────────────────────────────────────────────────────────

function CodeTab({ form, onChange, questionType }) {
  return (
    <div className={styles.tabContent}>
      {questionType === 'CODE_DEBUG' && (
        <>
          <div className={styles.sectionLabel}>Debug Info</div>
          <Field label="Bug Description" required wide hint="Describe what the bug is">
            <textarea className={styles.textarea} rows={3} value={form.bugDescription}
              onChange={e => onChange('bugDescription', e.target.value)}
              placeholder="The loop boundary condition is off-by-one causing ArrayIndexOutOfBoundsException on edge cases..." />
          </Field>
          <LangCodeBlock
            label="Buggy Code (shown to student)"
            supportedLanguages={form.supportedLanguages}
            values={form.buggyCodeJson}
            onChange={v => onChange('buggyCodeJson', v)}
          />
          <div className={styles.divider} />
        </>
      )}

      <div className={styles.sectionLabel}>Code Templates</div>

      <LangCodeBlock
        label="Starter Code (shown to student in editor)"
        supportedLanguages={form.supportedLanguages}
        values={form.starterCodeJson}
        onChange={v => onChange('starterCodeJson', v)}
      />

      <LangCodeBlock
        label="Driver Code (hidden — wraps student's function for execution)"
        supportedLanguages={form.supportedLanguages}
        values={form.driverCodeJson}
        onChange={v => onChange('driverCodeJson', v)}
      />

      <LangCodeBlock
        label="Solution Code (hidden — shown after submission)"
        supportedLanguages={form.supportedLanguages}
        values={form.solutionCodeJson}
        onChange={v => onChange('solutionCodeJson', v)}
      />
    </div>
  );
}

// ─── Tab 3: Approaches ────────────────────────────────────────────────────────

function ApproachesTab({ form, onChange }) {
  const approaches = form.approaches;

  const updateApproach = (id, key, value) => {
    onChange('approaches', approaches.map(a => a.id === id ? { ...a, [key]: value } : a));
  };

  const addApproach = () => {
    onChange('approaches', [...approaches, makeApproach()]);
  };

  const removeApproach = (id) => {
    if (approaches.length > 1) onChange('approaches', approaches.filter(a => a.id !== id));
  };

  const updateStep = (approachId, stepIdx, value) => {
    onChange('approaches', approaches.map(a => {
      if (a.id !== approachId) return a;
      const steps = [...a.steps];
      steps[stepIdx] = value;
      return { ...a, steps };
    }));
  };

  const addStep = (approachId) => {
    onChange('approaches', approaches.map(a =>
      a.id === approachId ? { ...a, steps: [...a.steps, ''] } : a));
  };

  const removeStep = (approachId, stepIdx) => {
    onChange('approaches', approaches.map(a => {
      if (a.id !== approachId) return a;
      return { ...a, steps: a.steps.filter((_, i) => i !== stepIdx) };
    }));
  };

  return (
    <div className={styles.tabContent}>
      <div className={styles.approachHeader}>
        <div className={styles.sectionLabel}>Solution Approaches</div>
        <div className={styles.approachHint}>Always add Brute Force first → then Optimal. This teaches the journey, not just the destination.</div>
      </div>

      {approaches.map((approach, idx) => (
        <div key={approach.id} className={styles.approachCard}>
          <div className={styles.approachCardHeader}>
            <div className={styles.approachNum}>Approach {idx + 1}</div>
            <select className={styles.approachTypeSelect}
              value={approach.type}
              onChange={e => updateApproach(approach.id, 'type', e.target.value)}>
              {APPROACH_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
            {approaches.length > 1 && (
              <button type="button" className={styles.removeBtn}
                onClick={() => removeApproach(approach.id)}>Remove</button>
            )}
          </div>

          <div className={styles.grid2}>
            <Field label="Approach Title">
              <input className={styles.input} value={approach.title}
                onChange={e => updateApproach(approach.id, 'title', e.target.value)}
                placeholder="e.g. HashSet Approach" />
            </Field>
            <Field label="Aha Moment ✨" hint="One sentence that makes it click">
              <input className={styles.input} value={approach.ahaMessage}
                onChange={e => updateApproach(approach.id, 'ahaMessage', e.target.value)}
                placeholder="If you've seen it before, the set already has it" />
            </Field>
          </div>

          <Field label="Intuition" wide hint="How should student think about this?">
            <textarea className={styles.textarea} rows={2} value={approach.intuition}
              onChange={e => updateApproach(approach.id, 'intuition', e.target.value)}
              placeholder="Track seen elements — HashSet gives O(1) lookup so we can detect duplicates in a single pass" />
          </Field>

          <Field label="When to Use This" wide hint="What signals tell you to pick this approach?">
            <textarea className={styles.textarea} rows={2} value={approach.whenToUseThis}
              onChange={e => updateApproach(approach.id, 'whenToUseThis', e.target.value)}
              placeholder="When memory is available and speed matters. If you see 'find duplicates', 'find missing', 'check existence' — think HashSet." />
          </Field>

          <div className={styles.grid2}>
            <Field label="Time Complexity">
              <input className={styles.input} value={approach.timeComplexity}
                onChange={e => updateApproach(approach.id, 'timeComplexity', e.target.value)}
                placeholder="O(n)" />
            </Field>
            <Field label="Space Complexity">
              <input className={styles.input} value={approach.spaceComplexity}
                onChange={e => updateApproach(approach.id, 'spaceComplexity', e.target.value)}
                placeholder="O(n)" />
            </Field>
          </div>

          <Field label="Step-by-Step Logic" wide>
            <div className={styles.stepsList}>
              {approach.steps.map((step, sIdx) => (
                <div key={sIdx} className={styles.stepRow}>
                  <span className={styles.stepNum}>{sIdx + 1}</span>
                  <input className={styles.input} value={step}
                    onChange={e => updateStep(approach.id, sIdx, e.target.value)}
                    placeholder={`Step ${sIdx + 1}...`} />
                  <button type="button" className={styles.removeStepBtn}
                    onClick={() => removeStep(approach.id, sIdx)}>×</button>
                </div>
              ))}
              <button type="button" className={styles.addStepBtn}
                onClick={() => addStep(approach.id)}>+ Add Step</button>
            </div>
          </Field>

          <div className={styles.sectionLabel} style={{ fontSize: '0.75rem', marginTop: '1rem' }}>Code Per Language</div>
          <LangCodeBlock
            label=""
            supportedLanguages={form.supportedLanguages}
            values={approach.codePerLanguage}
            onChange={v => updateApproach(approach.id, 'codePerLanguage', v)}
          />

          <Field label="Language Notes" wide hint="e.g. JAVA: Use HashSet.add() which returns false for duplicates">
            <textarea className={styles.textarea} rows={2}
              value={typeof approach.languageNotes === 'string' ? approach.languageNotes : JSON.stringify(approach.languageNotes)}
              onChange={e => updateApproach(approach.id, 'languageNotes', e.target.value)}
              placeholder='{"JAVA": "HashSet.add() returns false for duplicates", "PYTHON": "set is built-in, no import needed"}' />
          </Field>
        </div>
      ))}

      <button type="button" className={styles.addApproachBtn} onClick={addApproach}>
        + Add Another Approach
      </button>
    </div>
  );
}

// ─── Tab 4: Test Cases ────────────────────────────────────────────────────────

function TestCasesTab({ form, onChange }) {
  const testCases = form.testCases;

  const updateTC = (id, key, value) => {
    onChange('testCases', testCases.map(tc => tc.id === id ? { ...tc, [key]: value } : tc));
  };

  const addTC = () => onChange('testCases', [...testCases, makeTestCase()]);

  const removeTC = (id) => {
    if (testCases.length > 1) onChange('testCases', testCases.filter(tc => tc.id !== id));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed)) {
          const imported = parsed.map(tc => ({ ...makeTestCase(), ...tc }));
          onChange('testCases', [...testCases, ...imported]);
        }
      } catch {
        alert('Invalid JSON file. Expected array of test cases.');
      }
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const template = [
      { input: "5\n1 2 3 2 1", expectedOutput: "1 2", explanation: "1 and 2 appear twice", isSample: true, isHidden: false, isEdgeCase: false, weightage: 1 },
      { input: "1\n42", expectedOutput: "", explanation: "Single element — no duplicates", isSample: false, isHidden: true, isEdgeCase: true, weightage: 2 },
    ];
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'test_cases_template.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const sampleCount = testCases.filter(tc => tc.isSample).length;
  const hiddenCount = testCases.filter(tc => tc.isHidden).length;
  const edgeCount = testCases.filter(tc => tc.isEdgeCase).length;

  return (
    <div className={styles.tabContent}>
      <div className={styles.tcHeader}>
        <div>
          <div className={styles.sectionLabel}>Test Cases</div>
          <div className={styles.tcStats}>
            <span className={styles.tcStat}>{sampleCount} sample</span>
            <span className={styles.tcStat}>{hiddenCount} hidden</span>
            <span className={styles.tcStat}>{edgeCount} edge</span>
            <span className={styles.tcStat}>{testCases.length} total</span>
          </div>
        </div>
        <div className={styles.tcActions}>
          <button type="button" className={styles.tcTemplateBtn} onClick={downloadTemplate}>
            ↓ Download Template
          </button>
          <label className={styles.tcUploadBtn}>
            ↑ Import JSON
            <input type="file" accept=".json" onChange={handleFileUpload} hidden />
          </label>
        </div>
      </div>

      <div className={styles.tcNote}>
        💡 <strong>Sample</strong> test cases are shown to students. <strong>Hidden</strong> ones are used for grading only. <strong>Edge</strong> cases test boundary conditions.
      </div>

      {testCases.map((tc, idx) => (
        <div key={tc.id} className={`${styles.tcCard} ${tc.isEdgeCase ? styles.tcEdge : ''} ${tc.isHidden ? styles.tcHidden : ''}`}>
          <div className={styles.tcCardHeader}>
            <span className={styles.tcCardNum}>TC #{idx + 1}</span>
            <div className={styles.tcBadges}>
              {tc.isSample && <span className={styles.badge + ' ' + styles.badgeSample}>Sample</span>}
              {tc.isHidden && <span className={styles.badge + ' ' + styles.badgeHidden}>Hidden</span>}
              {tc.isEdgeCase && <span className={styles.badge + ' ' + styles.badgeEdge}>Edge</span>}
            </div>
            <div className={styles.tcToggles}>
              <label className={styles.toggleLabel}>
                <input type="checkbox" checked={tc.isSample}
                  onChange={e => updateTC(tc.id, 'isSample', e.target.checked)} />
                Sample
              </label>
              <label className={styles.toggleLabel}>
                <input type="checkbox" checked={tc.isHidden}
                  onChange={e => updateTC(tc.id, 'isHidden', e.target.checked)} />
                Hidden
              </label>
              <label className={styles.toggleLabel}>
                <input type="checkbox" checked={tc.isEdgeCase}
                  onChange={e => updateTC(tc.id, 'isEdgeCase', e.target.checked)} />
                Edge Case
              </label>
              <label className={styles.toggleLabel}>
                Weight:
                <input type="number" className={styles.weightInput}
                  value={tc.weightage} min={1} max={10}
                  onChange={e => updateTC(tc.id, 'weightage', Number(e.target.value))} />
              </label>
            </div>
            {testCases.length > 1 && (
              <button type="button" className={styles.removeBtn}
                onClick={() => removeTC(tc.id)}>Remove</button>
            )}
          </div>

          <div className={styles.grid2}>
            <Field label="Input">
              <textarea className={`${styles.textarea} ${styles.codeArea}`} rows={4}
                value={tc.input}
                onChange={e => updateTC(tc.id, 'input', e.target.value)}
                placeholder="5&#10;1 2 3 2 1" />
            </Field>
            <Field label="Expected Output">
              <textarea className={`${styles.textarea} ${styles.codeArea}`} rows={4}
                value={tc.expectedOutput}
                onChange={e => updateTC(tc.id, 'expectedOutput', e.target.value)}
                placeholder="1 2" />
            </Field>
          </div>

          {tc.isSample && (
            <Field label="Explanation" wide hint="Why does this input give this output? (shown to students)">
              <textarea className={styles.textarea} rows={2}
                value={tc.explanation}
                onChange={e => updateTC(tc.id, 'explanation', e.target.value)}
                placeholder="Numbers 1 and 2 each appear twice in the array" />
            </Field>
          )}
        </div>
      ))}

      <button type="button" className={styles.addApproachBtn} onClick={addTC}>
        + Add Test Case
      </button>
    </div>
  );
}

// ─── Tab 5: Learning Aids ─────────────────────────────────────────────────────

function LearningAidsTab({ form, onChange }) {
  const mistakes = form.commonMistakes;

  const updateMistake = (id, key, value) => {
    onChange('commonMistakes', mistakes.map(m => m.id === id ? { ...m, [key]: value } : m));
  };

  const addMistake = () => onChange('commonMistakes', [...mistakes, makeMistake()]);
  const removeMistake = (id) => {
    if (mistakes.length > 1) onChange('commonMistakes', mistakes.filter(m => m.id !== id));
  };

  const hintPlaceholders = [
    'Vague nudge — push toward the right domain (e.g. "Think about what data structure guarantees uniqueness")',
    'More specific — point to the mechanism (e.g. "What does a HashSet guarantee when you add an element?")',
    'Almost there — near giveaway (e.g. "Use a HashSet — if add() returns false, you found a duplicate")',
  ];

  return (
    <div className={styles.tabContent}>
      <div className={styles.sectionLabel}>Progressive Hints</div>
      <div className={styles.hintsNote}>Three hints from vague to specific. Students choose how much help they want.</div>

      {form.hints.map((hint, i) => (
        <Field key={i} label={`Hint ${i + 1} — ${['Gentle nudge', 'Closer look', 'Near giveaway'][i]}`} wide>
          <textarea className={styles.textarea} rows={2}
            value={hint}
            onChange={e => {
              const hints = [...form.hints];
              hints[i] = e.target.value;
              onChange('hints', hints);
            }}
            placeholder={hintPlaceholders[i]} />
        </Field>
      ))}

      <div className={styles.divider} />
      <div className={styles.sectionLabel}>Common Mistakes</div>
      <div className={styles.hintsNote}>Tag mistakes by type so students can track their mistake patterns over time.</div>

      {mistakes.map((m, idx) => (
        <div key={m.id} className={styles.mistakeCard}>
          <div className={styles.mistakeHeader}>
            <span className={styles.mistakeNum}>Mistake {idx + 1}</span>
            <select className={styles.mistakeTypeSelect} value={m.type}
              onChange={e => updateMistake(m.id, 'type', e.target.value)}>
              {MISTAKE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            {mistakes.length > 1 && (
              <button type="button" className={styles.removeBtn}
                onClick={() => removeMistake(m.id)}>Remove</button>
            )}
          </div>
          <Field label="Description" wide>
            <textarea className={styles.textarea} rows={2} value={m.description}
              onChange={e => updateMistake(m.id, 'description', e.target.value)}
              placeholder="e.g. Not handling the empty array case — always check if input length is 0 first" />
          </Field>
        </div>
      ))}

      <button type="button" className={styles.addApproachBtn} onClick={addMistake}>
        + Add Common Mistake
      </button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CodingQuestionPage() {
const router = useRouter();
const [questionType, setQuestionType] = useState('CODE_WRITE');

useEffect(() => {
  if (router.isReady) {
    const type = router.query.type === 'CODE_DEBUG' ? 'CODE_DEBUG' : 'CODE_WRITE';
    setQuestionType(type);
    setForm(prev => ({ ...prev, questionType: type }));
  }
}, [router.isReady, router.query.type]);
  
  const [form, setForm] = useState({ ...initialForm, questionType });
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const onChange = useCallback((key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  }, []);

  // Move this OUTSIDE the component, before `export default function CodingQuestionPage()`
const buildPayload = (form) => {
  const approachesJson = JSON.stringify(form.approaches.map(a => ({
    type: a.type,
    title: a.title,
    ahaMessage: a.ahaMessage,
    intuition: a.intuition,
    whenToUseThis: a.whenToUseThis,
    timeComplexity: a.timeComplexity,
    spaceComplexity: a.spaceComplexity,
    steps: a.steps.filter(s => s.trim()),
    languageNotes: typeof a.languageNotes === 'string'
      ? (() => { try { return JSON.parse(a.languageNotes); } catch { return {}; } })()
      : a.languageNotes,
    codePerLanguage: a.codePerLanguage,
  })));

  return {
    questionType: form.questionType,
    questionText: form.questionText,
    examCategory: form.examCategory,
    examType: form.examType,
    difficultyLevel: form.difficultyLevel,
    subject: form.subject,
    topic: form.topic,
    language: form.language,
    marks: form.marks,
    negativeMarks: form.negativeMarks,
    timeLimitSeconds: form.timeLimitSeconds || null,
    isActive: true,
    problemStatement: form.problemStatement,
    inputFormat: form.inputFormat,
    outputFormat: form.outputFormat,
    constraints: form.constraints,
    realWorldContext: form.realWorldContext,
    supportedLanguages: form.supportedLanguages,
    expectedTimeComplexity: form.expectedTimeComplexity,
    expectedSpaceComplexity: form.expectedSpaceComplexity,
    prerequisitesJson: form.prerequisites,
    companyTagsJson: form.companyTags,
    starterCode: JSON.stringify(form.starterCodeJson),
    solutionCode: JSON.stringify(form.solutionCodeJson),
    driverCode: JSON.stringify(form.driverCodeJson),
    buggyCode: form.questionType === 'CODE_DEBUG'
      ? JSON.stringify(form.buggyCodeJson) : null,
    bugDescription: form.questionType === 'CODE_DEBUG'
      ? form.bugDescription : null,
    approachesJson,
    hintsJson: form.hints.filter(h => h.trim()),
    commonMistakesJson: JSON.stringify(form.commonMistakes.map(m => ({
      type: m.type,
      description: m.description,
    }))),
    testCases: form.testCases
      .filter(tc => tc.input.trim())
      .map(tc => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        explanation: tc.explanation || null,
        isSample: tc.isSample,
        isHidden: tc.isHidden,
        isEdgeCase: tc.isEdgeCase,
        weightage: tc.weightage,
        displayOrder: tc.displayOrder,
      })),
  };
};

  const handleSubmit = async () => {
    setError(null);
    await submitForm(form);
};

const submitForm = async (currentForm) => {
    if (!currentForm.questionText || !currentForm.examCategory || 
        !currentForm.examType || !currentForm.difficultyLevel) {
        setError('Please fill in all required fields in the Problem tab.');
        setActiveTab(0);
        return;
    }
    if (currentForm.supportedLanguages.length === 0) {
        setError('Select at least one supported language.');
        setActiveTab(0);
        return;
    }
    setSaving(true);
    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/admin/questions/coding', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(buildPayload(currentForm)),
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.message || `Server error ${res.status}`);
        }
        setSuccess(true);
        setTimeout(() => router.push('/admin/questions'), 1500);
    } catch (err) {
        setError(err.message);
    } finally {
        setSaving(false);
    }
};

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <button type="button" className={styles.backBtn}
          onClick={() => router.push('/admin/questions')}>
          ← Back
        </button>
        <div className={styles.headerInfo}>
          <div className={styles.pageTitle}>
            {questionType === 'CODE_DEBUG' ? '🐛 Code Debug Question' : '💻 Code Write Question'}
          </div>
          <div className={styles.pageSubtitle}>
            {questionType === 'CODE_DEBUG'
              ? 'Student identifies and fixes a bug in provided code'
              : 'Student writes code to solve a real-world problem'}
          </div>
        </div>
        <button
          type="button"
          className={`${styles.saveBtn} ${saving ? styles.saveBtnLoading : ''}`}
          onClick={handleSubmit}
          disabled={saving}
        >
          {saving ? 'Saving...' : success ? '✓ Saved!' : 'Save Question'}
        </button>
      </div>

      {error && (
        <div className={styles.errorBanner}>
          ⚠ {error}
          <button type="button" onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* Tabs */}
      <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* Tab Content */}
      {activeTab === 0 && <ProblemTab form={form} onChange={onChange} questionType={questionType} />}
      {activeTab === 1 && <CodeTab form={form} onChange={onChange} questionType={questionType} />}
      {activeTab === 2 && <ApproachesTab form={form} onChange={onChange} />}
      {activeTab === 3 && <TestCasesTab form={form} onChange={onChange} />}
      {activeTab === 4 && <LearningAidsTab form={form} onChange={onChange} />}

      {/* Bottom Save */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomProgress}>
          Tab {activeTab + 1} of {TABS.length} — {TABS[activeTab]}
        </div>
        <div className={styles.bottomActions}>
          {activeTab > 0 && (
            <button type="button" className={styles.prevBtn}
              onClick={() => setActiveTab(t => t - 1)}>← Previous</button>
          )}
          {activeTab < TABS.length - 1 && (
            <button type="button" className={styles.nextBtn}
              onClick={() => setActiveTab(t => t + 1)}>Next →</button>
          )}
          {activeTab === TABS.length - 1 && (
            <button type="button" className={styles.saveBtn}
              onClick={handleSubmit} disabled={saving}>
              {saving ? 'Saving...' : 'Save Question'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}