import styles from '../../pages/admin/Admin.module.css'
import { useState } from 'react'

const VISUAL_TYPES  = ['mirror_image','water_image','image_options','pattern_matrix','odd_one_out','figure_series']
const VERBAL_TYPES  = ['reading_comprehension','sentence_arrangement','para_jumble','error_spotting','cloze_test','synonym_antonym']
const PASSAGE_TYPES = ['reading_comprehension','cloze_test']
const ARRANGE_TYPES = ['sentence_arrangement','para_jumble']
const DI_TYPES      = ['table_di','bar_chart_di','pie_chart_di','line_graph_di','caselet_di']
const DI_CHART_TYPES= ['bar_chart_di','pie_chart_di','line_graph_di']
const DI_TABLE_TYPES= ['table_di']
const DI_TEXT_TYPES = ['caselet_di']
const CODE_TYPES    = ['code_output','code_write','code_debug','code_fill','sql_output','flowchart_mcq']
const CODE_MCQ_TYPES= ['code_output','sql_output','flowchart_mcq']
const CODE_EDIT_TYPES=['code_write','code_debug']
const LANG_OPTIONS  = [
  { value:'python',     label:'Python'     },
  { value:'javascript', label:'JavaScript' },
  { value:'java',       label:'Java'       },
  { value:'c',          label:'C'          },
  { value:'cpp',        label:'C++'        },
  { value:'sql',        label:'SQL'        },
]
const LANG_LABELS = {
  english:'English', hindi:'Hindi', telugu:'Telugu',
  tamil:'Tamil', kannada:'Kannada', malayalam:'Malayalam',
  marathi:'Marathi', bengali:'Bengali'
}
const TYPE_LABELS = {
  mcq:'Multiple Choice (Text)', true_false:'True / False',
  fill_blank:'Fill in the Blank', text:'Type Answer',
  multi_correct:'Multi-Select (multiple correct)',
  mirror_image:'🪞 Mirror Image', water_image:'💧 Water Image',
  image_mcq:'🖼️ Image + Text Options', image_options:'🖼️ Text Question + Image Options',
  pattern_matrix:'🔢 Pattern Matrix (3×3)', odd_one_out:'🔍 Odd One Out', figure_series:'📐 Figure Series',
  reading_comprehension:'📖 Reading Comprehension', sentence_arrangement:'🔀 Sentence Arrangement',
  para_jumble:'🔀 Para Jumble', error_spotting:'🔍 Error Spotting',
  cloze_test:'📝 Cloze Test', synonym_antonym:'📚 Synonym / Antonym',
  table_di:'📊 Table DI', bar_chart_di:'📊 Bar Chart DI', pie_chart_di:'📊 Pie Chart DI',
  line_graph_di:'📊 Line Graph DI', caselet_di:'📊 Caselet DI',
  code_output:'💻 Code Output', code_write:'💻 Code Writing', code_debug:'🐛 Code Debugging',
  code_fill:'💻 Fill the Code', sql_output:'🗄️ SQL Output', flowchart_mcq:'📊 Flowchart MCQ',
}

export default function QuestionForm({
  form, setForm,
  editId, saving, error, setError,
  jsonError, setJsonError,
  cats, filteredSC, filteredLvls,
  groupSubQuestions, setGroupSubQuestions,
  onSave, onCancel,
}) {
  const [previewImg, setPreviewImg] = useState(null)

  const ImageUrlInput = ({ value, onChange, placeholder }) => {
    const isDirectImage = (url) => {
      if (!url.trim()) return true
      const directHosts = ['i.ibb.co','i.imgur.com','images.unsplash.com','res.cloudinary.com','drive.google.com/uc','s3.amazonaws.com']
      const imageExtensions = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i
      return imageExtensions.test(url) || directHosts.some(h => url.includes(h))
    }
    const warn = value.trim() && !isDirectImage(value)
    return (
      <div>
        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          <input value={value} onChange={onChange}
            placeholder={placeholder || 'https://i.ibb.co/xxx/image.jpg'}
            style={{ flex:1, background:'var(--surface)', border:`1.5px solid ${warn?'var(--fail)':'var(--border)'}`, borderRadius:9, padding:'8px 12px', color:'var(--text)', fontSize:'.85rem', outline:'none' }}/>
          {value.trim() && (
            <button type="button" onClick={() => setPreviewImg(value)}
              style={{ background:'rgba(78,205,196,.1)', border:'1px solid rgba(78,205,196,.2)', borderRadius:8, padding:'6px 10px', cursor:'pointer', fontSize:'.75rem', color:'var(--accent3)', whiteSpace:'nowrap' }}>
              👁 Preview
            </button>
          )}
        </div>
        {warn && (
          <div style={{ fontSize:'.72rem', color:'var(--fail)', marginTop:4, lineHeight:1.5 }}>
            ⚠️ This looks like a share page URL, not a direct image URL.
            {value.includes('ibb.co') && !value.includes('i.ibb.co') && <span> For ImgBB use <strong>i.ibb.co</strong> — right click the image → Copy image address.</span>}
            {value.includes('imgur.com') && !value.includes('i.imgur.com') && <span> For Imgur use <strong>i.imgur.com/id.jpg</strong> format.</span>}
            {value.includes('drive.google.com') && !value.includes('uc?') && <span> For Google Drive use: <strong>drive.google.com/uc?export=view&id=FILE_ID</strong></span>}
          </div>
        )}
      </div>
    )
  }

  const JsonEditor = ({ label, value, onChange, hint }) => (
    <div className={styles.field}>
      <label>{label}</label>
      {hint && <div style={{ fontSize:'.72rem', color:'var(--muted)', marginBottom:6 }}>{hint}</div>}
      <textarea value={value} onChange={e => { onChange(e.target.value); setJsonError('') }}
        rows={10}
        style={{ fontFamily:'var(--font-mono)', fontSize:'.78rem', lineHeight:1.6, background:'var(--surface)', border:`1.5px solid ${jsonError?'var(--fail)':'var(--border)'}`, borderRadius:10, padding:'10px 12px', color:'var(--text)', outline:'none', resize:'vertical', width:'100%' }}/>
      {jsonError && <div style={{ fontSize:'.75rem', color:'var(--fail)', marginTop:4 }}>⚠️ {jsonError}</div>}
    </div>
  )

  return (
    <div>
      {/* Image preview */}
      {previewImg && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', zIndex:999999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}
          onClick={() => setPreviewImg(null)}>
          <div style={{ background:'var(--card)', borderRadius:16, padding:20, maxWidth:500, width:'100%', textAlign:'center' }}>
            <img src={previewImg} alt="Preview" style={{ maxWidth:'100%', maxHeight:400, objectFit:'contain', borderRadius:10 }} onError={e=>{e.target.src='/placeholder.png'}}/>
            <div style={{ marginTop:12, fontSize:'.8rem', color:'var(--muted)' }}>Click anywhere to close</div>
          </div>
        </div>
      )}

      {error && <div className={styles.errorMsg}>{error}</div>}

      {/* Category / SubCategory / Level */}
      <div className={styles.twoFields}>
        <div className={styles.field}>
          <label>Category</label>
          <select value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value, subCategory:'', level:''}))}>
            <option value="">Select category</option>
            {cats.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div className={styles.field}>
          <label>Sub-Category</label>
          <select value={form.subCategory} onChange={e => setForm(f => ({...f, subCategory:e.target.value, level:''}))} disabled={!form.category}>
            <option value="">Select sub-category</option>
            {filteredSC.map(sc => <option key={sc._id} value={sc._id}>{sc.icon} {sc.name}</option>)}
          </select>
        </div>
      </div>
      <div className={styles.field}>
        <label>Level *</label>
        <select value={form.level} onChange={e => setForm(f => ({...f, level:e.target.value}))} disabled={!form.subCategory && !form.category}>
          <option value="">Select level</option>
          {filteredLvls.map(l => <option key={l._id} value={l._id}>{l.title} ({l.difficulty})</option>)}
        </select>
      </div>

      {/* Type & Language */}
      <div className={styles.twoFields}>
        <div className={styles.field}>
          <label>Question Type *</label>
          <select value={form.type} onChange={e => setForm(f => ({...f, type:e.target.value, correctOptions:[0], correctAnswer:''}))}>
            <optgroup label="── Standard Types ──">
              {['mcq','true_false','fill_blank','text','multi_correct'].map(k => <option key={k} value={k}>{TYPE_LABELS[k]}</option>)}
            </optgroup>
            <optgroup label="── Visual Types (Phase 1) ──">
              {['mirror_image','water_image','image_mcq','image_options','pattern_matrix','odd_one_out','figure_series'].map(k => <option key={k} value={k}>{TYPE_LABELS[k]}</option>)}
            </optgroup>
            <optgroup label="── Verbal Types (Phase 2) ──">
              {['reading_comprehension','sentence_arrangement','para_jumble','error_spotting','cloze_test','synonym_antonym'].map(k => <option key={k} value={k}>{TYPE_LABELS[k]}</option>)}
            </optgroup>
            <optgroup label="── Data Interpretation (Phase 3) ──">
              {['table_di','bar_chart_di','pie_chart_di','line_graph_di','caselet_di'].map(k => <option key={k} value={k}>{TYPE_LABELS[k]}</option>)}
            </optgroup>
            <optgroup label="── Technical / Coding (Phase 4A) ──">
              {['code_output','code_write','code_debug','code_fill','sql_output','flowchart_mcq'].map(k => <option key={k} value={k}>{TYPE_LABELS[k]}</option>)}
            </optgroup>
          </select>
        </div>
        <div className={styles.field}>
          <label>Language</label>
          <select value={form.language} onChange={e => setForm(f => ({...f, language:e.target.value}))}>
            {Object.entries(LANG_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {/* Info boxes */}
      {(VISUAL_TYPES.includes(form.type) || form.type==='image_mcq') && (
        <div style={{ background:'rgba(78,205,196,.07)', border:'1px solid rgba(78,205,196,.2)', borderRadius:10, padding:'10px 14px', fontSize:'.82rem', color:'var(--text)', marginBottom:8 }}>
          {form.type==='mirror_image'  && '🪞 Upload the original image. Then upload 4 mirror image options below.'}
          {form.type==='water_image'   && '💧 Upload the original image. Then upload 4 water image options below.'}
          {form.type==='image_mcq'     && '🖼️ Upload the question image. Options are text (like normal MCQ).'}
          {form.type==='image_options' && '🖼️ Question is text only. Upload 4 image URLs as options below.'}
          {form.type==='pattern_matrix'&& '🔢 Upload 8 images for the 3×3 grid. Then upload 4 option images.'}
          {form.type==='odd_one_out'   && '🔍 Upload 4 images. User picks the one that doesn\'t belong.'}
          {form.type==='figure_series' && '📐 Upload 3-5 series images, then 4 option images for what comes next.'}
        </div>
      )}
      {VERBAL_TYPES.includes(form.type) && (
        <div style={{ background:'rgba(99,102,241,.07)', border:'1px solid rgba(99,102,241,.2)', borderRadius:10, padding:'10px 14px', fontSize:'.82rem', color:'var(--text)', marginBottom:8 }}>
          {form.type==='reading_comprehension' && '📖 Enter the passage below. Then write the first question + options.'}
          {form.type==='sentence_arrangement'  && '🔀 Enter each sentence as P, Q, R, S. Then enter the correct order (e.g. QPRS).'}
          {form.type==='para_jumble'           && '🔀 Enter each paragraph as P, Q, R, S. Then enter the correct order.'}
          {form.type==='error_spotting'        && '🔍 Split the sentence into segments. Select which segment has the error.'}
          {form.type==='cloze_test'            && '📝 Enter the passage with blanks marked as _____. Each blank is a sub-question.'}
          {form.type==='synonym_antonym'       && '📚 Write the question (e.g. "Find synonym of ELOQUENT"). Add 4 options.'}
        </div>
      )}
      {DI_TYPES.includes(form.type) && (
        <div style={{ background:'rgba(245,166,35,.07)', border:'1px solid rgba(245,166,35,.25)', borderRadius:10, padding:'10px 14px', fontSize:'.82rem', color:'var(--text)', marginBottom:8 }}>
          {form.type==='table_di'      && '📋 Enter table data as JSON. Add the first question + options, then use "+ Add Sub-question" for more.'}
          {form.type==='bar_chart_di'  && '📊 Enter bar chart data as JSON (labels + datasets). Add questions about the chart.'}
          {form.type==='pie_chart_di'  && '🥧 Enter pie chart data as JSON (labels + data array). Add questions about the chart.'}
          {form.type==='line_graph_di' && '📈 Enter line graph data as JSON (labels + datasets). Add questions about the graph.'}
          {form.type==='caselet_di'    && '📝 Enter a text passage with embedded numbers/data. Add MCQ questions about it.'}
        </div>
      )}
      {CODE_TYPES.includes(form.type) && (
        <div style={{ background:'rgba(61,220,132,.07)', border:'1px solid rgba(61,220,132,.2)', borderRadius:10, padding:'10px 14px', fontSize:'.82rem', color:'var(--text)', marginBottom:8 }}>
          {form.type==='code_output'   && '💻 Write a code snippet. Add 4 MCQ options for the predicted output.'}
          {form.type==='code_write'    && '💻 Write the problem description in question text. Add test cases below.'}
          {form.type==='code_debug'    && '🐛 Write the buggy code in the snippet below. Add test cases. Students fix the bug.'}
          {form.type==='code_fill'     && '💻 Write code with one blank line (use ______ for the blank). Enter the correct answer below.'}
          {form.type==='sql_output'    && '🗄️ Enter the table schema, then the SQL query. Add MCQ options for what it returns.'}
          {form.type==='flowchart_mcq' && '📊 Upload flowchart image URL. Add MCQ options for what the flowchart outputs.'}
          {/* Preview in CodePage button for code_write and code_debug */}
          {CODE_EDIT_TYPES.includes(form.type) && editId && (
            <div style={{ marginTop:10 }}>
              <button
                type="button"
                onClick={() => window.open(`/code/${editId}`, '_blank')}
                style={{ padding:'6px 14px', background:'#238636', color:'#fff', border:'none', borderRadius:8, fontWeight:600, fontSize:'.8rem', cursor:'pointer' }}>
                ↗ Preview in Code Editor
              </button>
              <span style={{ fontSize:'.72rem', color:'var(--muted)', marginLeft:8 }}>Opens the full LeetCode-style page</span>
            </div>
          )}
        </div>
      )}

      {/* Question text */}
      <div className={styles.field}>
        <label>Question Text *</label>
        <textarea value={form.question} onChange={e => setForm(f => ({...f, question:e.target.value}))} placeholder="Write the question here…" rows={3}/>
      </div>

      {/* Passage — reading_comprehension / cloze_test */}
      {PASSAGE_TYPES.includes(form.type) && (
        <div className={styles.field}>
          <label>Passage Text *</label>
          <textarea value={form.passageText} onChange={e => setForm(f => ({...f, passageText:e.target.value}))}
            placeholder="Enter the full passage here…" rows={6} style={{ lineHeight:1.7, fontSize:'.88rem' }}/>
          <div style={{ fontSize:'.72rem', color:'var(--muted)', marginTop:4 }}>{form.passageText.trim().split(/\s+/).filter(Boolean).length} words</div>
        </div>
      )}

      {/* Caselet DI */}
      {DI_TEXT_TYPES.includes(form.type) && (
        <div className={styles.field}>
          <label>Caselet Text * (include numbers and data inline)</label>
          <textarea value={form.passageText} onChange={e => setForm(f => ({...f, passageText:e.target.value}))}
            placeholder="e.g. In 2023, Company A earned ₹120 crore…" rows={6} style={{ lineHeight:1.7, fontSize:'.88rem' }}/>
          <div style={{ fontSize:'.72rem', color:'var(--muted)', marginTop:4 }}>{form.passageText.trim().split(/\s+/).filter(Boolean).length} words</div>
        </div>
      )}

      {/* DI chart JSON editors */}
      {(form.type==='bar_chart_di'||form.type==='line_graph_di') && (
        <JsonEditor
          label={`${form.type==='bar_chart_di'?'Bar Chart':'Line Graph'} Data (JSON) *`}
          value={form.chartDataJson}
          onChange={v => setForm(f => ({...f, chartDataJson:v}))}
          hint={`Format: { "title": "...", "labels": ["Jan","Feb",...], "datasets": [{ "label": "Revenue", "data": [42,58,...] }] }`}
        />
      )}
      {form.type==='pie_chart_di' && (
        <JsonEditor label="Pie Chart Data (JSON) *" value={form.pieDataJson}
          onChange={v => setForm(f => ({...f, pieDataJson:v}))}
          hint={`Format: { "title": "...", "labels": ["TCS","Infosys",...], "data": [35,25,...], "unit": "%" }`}
        />
      )}
      {DI_TABLE_TYPES.includes(form.type) && (
        <JsonEditor label="Table Data (JSON) *" value={form.tableDataJson}
          onChange={v => setForm(f => ({...f, tableDataJson:v}))}
          hint={`Format: { "title": "...", "headers": ["Company","Q1","Q2"], "rows": [["TCS","12%","14%"], ...] }`}
        />
      )}

      {/* Code — language picker */}
      {CODE_TYPES.includes(form.type) && form.type!=='flowchart_mcq' && (
        <div className={styles.field}>
        <label>Default Language <span style={{ fontWeight:400, color:'var(--muted)', fontSize:'.76rem' }}>(user can switch on the code page)</span></label>
          <select value={form.codeLanguage} onChange={e => setForm(f => ({...f, codeLanguage:e.target.value}))}>
            {LANG_OPTIONS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>
      )}

      {/* SQL schema */}
      {form.type==='sql_output' && (
        <div className={styles.field}>
          <label>Table Schema <span style={{ fontWeight:400, color:'var(--muted)', fontSize:'.76rem' }}>(shown above query)</span></label>
          <textarea value={form.sqlSchema} onChange={e => setForm(f => ({...f, sqlSchema:e.target.value}))}
            placeholder={`Employees(id INT, name VARCHAR, dept VARCHAR, salary INT)`}
            rows={4} style={{ fontFamily:'var(--font-mono)', fontSize:'.82rem', lineHeight:1.6 }}/>
        </div>
      )}

      {/* Code snippet */}
      {CODE_TYPES.includes(form.type) && form.type!=='flowchart_mcq' && (
        <div className={styles.field}>
          <label>{form.type==='code_debug'?'Buggy Code Snippet *':form.type==='code_fill'?'Code Snippet * (use ______ for blank)':form.type==='sql_output'?'SQL Query *':'Code Snippet *'}</label>
          <textarea value={form.codeSnippet} onChange={e => setForm(f => ({...f, codeSnippet:e.target.value}))}
            placeholder={form.type==='sql_output'?'SELECT dept, AVG(salary) FROM Employees GROUP BY dept;':form.type==='code_fill'?`def add(a, b):\n    return ______`:`def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n-1)\n\nprint(factorial(5))`}
            rows={10} style={{ fontFamily:'var(--font-mono)', fontSize:'.82rem', lineHeight:1.6, resize:'vertical' }}/>
        </div>
      )}

      {/* Blank line number */}
      {form.type==='code_fill' && (
        <div className={styles.field}>
          <label>Blank Line Number * <span style={{ fontWeight:400, color:'var(--muted)', fontSize:'.76rem' }}>(which line has the blank)</span></label>
          <input type="number" min={1} value={form.blankedLine} onChange={e => setForm(f => ({...f, blankedLine:+e.target.value}))} style={{ width:100 }}/>
        </div>
      )}

      {/* Test cases */}
      {CODE_EDIT_TYPES.includes(form.type) && (
        <div className={styles.field}>
          <label>Test Cases * <span style={{ fontWeight:400, color:'var(--muted)', fontSize:'.76rem' }}>(expected output checked server-side, not shown to students)</span></label>
          {form.testCases.map((tc, i) => (
            <div key={i} style={{ background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:10, padding:'10px 12px', marginBottom:8 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                <input value={tc.label}
                  onChange={e => { const arr=[...form.testCases]; arr[i]={...arr[i],label:e.target.value}; setForm(f=>({...f,testCases:arr})) }}
                  placeholder={`Test ${i+1} label`}
                  style={{ width:160, background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:8, padding:'5px 10px', color:'var(--text)', fontSize:'.82rem', outline:'none' }}/>
                {form.testCases.length > 1 && (
                  <button onClick={() => setForm(f => ({...f, testCases:f.testCases.filter((_,j)=>j!==i)}))}
                    style={{ fontSize:'.75rem', padding:'3px 8px', borderRadius:6, border:'1px solid var(--fail)', background:'rgba(255,71,87,.08)', color:'var(--fail)', cursor:'pointer' }}>
                    Remove
                  </button>
                )}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                <div>
                  <div style={{ fontSize:'.7rem', color:'var(--muted)', marginBottom:3, fontWeight:700 }}>Input (stdin)</div>
                  <textarea value={tc.input}
                    onChange={e => { const arr=[...form.testCases]; arr[i]={...arr[i],input:e.target.value}; setForm(f=>({...f,testCases:arr})) }}
                    placeholder="5" rows={2}
                    style={{ width:'100%', fontFamily:'var(--font-mono)', fontSize:'.8rem', background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:8, padding:'6px 10px', color:'var(--text)', outline:'none', resize:'vertical' }}/>
                </div>
                <div>
                  <div style={{ fontSize:'.7rem', color:'var(--muted)', marginBottom:3, fontWeight:700 }}>Expected Output *</div>
                  <textarea value={tc.expectedOutput}
                    onChange={e => { const arr=[...form.testCases]; arr[i]={...arr[i],expectedOutput:e.target.value}; setForm(f=>({...f,testCases:arr})) }}
                    placeholder="120" rows={2}
                    style={{ width:'100%', fontFamily:'var(--font-mono)', fontSize:'.8rem', background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:8, padding:'6px 10px', color:'var(--text)', outline:'none', resize:'vertical' }}/>
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => setForm(f => ({...f, testCases:[...f.testCases, {input:'', expectedOutput:'', label:`Test ${f.testCases.length+1}`}]}))}
            style={{ fontSize:'.82rem', padding:'7px 16px', borderRadius:9, border:'1.5px dashed var(--accent)', background:'rgba(99,102,241,.05)', color:'var(--accent)', cursor:'pointer', width:'100%' }}>
            + Add Test Case
          </button>
        </div>
      )}

      {/* Flowchart image */}
      {form.type==='flowchart_mcq' && (
        <div className={styles.field}>
          <label>Flowchart Image URL *</label>
          <ImageUrlInput value={form.imageUrl} onChange={e => setForm(f => ({...f, imageUrl:e.target.value}))} placeholder="https://example.com/flowchart.png"/>
          {form.imageUrl && <img src={form.imageUrl} alt="Flowchart preview" style={{ marginTop:8, maxHeight:200, maxWidth:'100%', borderRadius:8, objectFit:'contain', border:'1.5px solid var(--border)' }} onError={e=>{e.target.style.display='none'}}/>}
        </div>
      )}

      {/* Sentence arrangement segments */}
      {ARRANGE_TYPES.includes(form.type) && (
        <div className={styles.field}>
          <label>{form.type==='para_jumble'?'Paragraphs':'Sentences'} (P, Q, R, S…) *</label>
          {form.segments.map((seg, i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:8, alignItems:'flex-start' }}>
              <span style={{ minWidth:24, height:36, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'.9rem', color:'var(--accent)', flexShrink:0 }}>{String.fromCharCode(80+i)}</span>
              <textarea value={seg} onChange={e => { const arr=[...form.segments]; arr[i]=e.target.value; setForm(f=>({...f,segments:arr})) }}
                placeholder={`${form.type==='para_jumble'?'Paragraph':'Sentence'} ${String.fromCharCode(80+i)}…`}
                rows={form.type==='para_jumble'?3:2}
                style={{ flex:1, background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:9, padding:'8px 12px', color:'var(--text)', fontSize:'.85rem', outline:'none', resize:'vertical' }}/>
            </div>
          ))}
          {form.segments.length < 6 && (
            <button onClick={() => setForm(f => ({...f, segments:[...f.segments, '']}))}
              style={{ fontSize:'.78rem', padding:'5px 12px', borderRadius:8, border:'1.5px dashed var(--border)', background:'var(--surface)', color:'var(--muted)', cursor:'pointer' }}>
              + Add {String.fromCharCode(80+form.segments.length)}
            </button>
          )}
          <div className={styles.field} style={{ marginTop:12 }}>
            <label>Correct Order * <span style={{ fontWeight:400, color:'var(--muted)', fontSize:'.76rem' }}>(e.g. QPRS)</span></label>
            <input value={form.correctOrder} onChange={e => setForm(f => ({...f, correctOrder:e.target.value.toUpperCase()}))}
              placeholder="QPRS" maxLength={8}
              style={{ textTransform:'uppercase', letterSpacing:'0.15em', fontWeight:700, fontSize:'1.1rem', width:120 }}/>
          </div>
        </div>
      )}

      {/* Error spotting segments */}
      {form.type==='error_spotting' && (
        <div className={styles.field}>
          <label>Sentence Segments * — click radio to mark which has the error</label>
          {form.errorSegments.map((seg, i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
              <input type="radio" name="errorSeg" checked={form.correctSegmentIndex===i} onChange={() => setForm(f => ({...f, correctSegmentIndex:i}))} style={{ width:16, height:16, flexShrink:0, cursor:'pointer' }}/>
              <input value={seg} onChange={e => { const arr=[...form.errorSegments]; arr[i]=e.target.value; setForm(f=>({...f,errorSegments:arr})) }}
                placeholder={`Segment ${i+1}…`}
                style={{ flex:1, background:'var(--surface)', border:`1.5px solid ${form.correctSegmentIndex===i?'var(--fail)':'var(--border)'}`, borderRadius:9, padding:'8px 12px', color:'var(--text)', fontSize:'.85rem', outline:'none' }}/>
              {form.correctSegmentIndex===i && <span style={{ color:'var(--fail)', fontWeight:700, fontSize:'.82rem' }}>← Error</span>}
            </div>
          ))}
          {form.errorSegments.length < 6 && (
            <button onClick={() => setForm(f => ({...f, errorSegments:[...f.errorSegments, '']}))}
              style={{ fontSize:'.78rem', padding:'5px 12px', borderRadius:8, border:'1.5px dashed var(--border)', background:'var(--surface)', color:'var(--muted)', cursor:'pointer' }}>
              + Add Segment
            </button>
          )}
        </div>
      )}

      {/* Visual image fields */}
      {(form.type==='mirror_image'||form.type==='water_image'||form.type==='image_mcq'||form.type==='image_options') && (
        <div className={styles.field}>
          <label>{form.type==='image_mcq'?'Question Image URL *':form.type==='image_options'?'Question Image URL (optional)':'Original Image URL *'}</label>
          <ImageUrlInput value={form.imageUrl} onChange={e => setForm(f => ({...f, imageUrl:e.target.value}))} placeholder="https://example.com/original.png"/>
          {form.imageUrl && <img src={form.imageUrl} alt="Preview" style={{ marginTop:8, maxHeight:120, maxWidth:'100%', borderRadius:8, objectFit:'contain', border:'1.5px solid var(--border)' }} onError={e=>{e.target.style.display='none'}}/>}
        </div>
      )}
      {form.type==='figure_series' && (
        <div className={styles.field}>
          <label>Series Images * (3-5 images)</label>
          {form.seriesImages.slice(0,5).map((url,i) => (
            <div key={i} style={{ marginBottom:8 }}>
              <div style={{ fontSize:'.72rem', color:'var(--muted)', marginBottom:4, fontWeight:700 }}>Image {i+1}{i<3?' *':' (optional)'}</div>
              <ImageUrlInput value={url} onChange={e => { const arr=[...form.seriesImages]; arr[i]=e.target.value; setForm(f=>({...f,seriesImages:arr})) }} placeholder={`https://example.com/series${i+1}.png`}/>
            </div>
          ))}
        </div>
      )}
      {form.type==='pattern_matrix' && (
        <div className={styles.field}>
          <label>Matrix Images * (8 images for 3×3 grid)</label>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
            {form.matrixImages.slice(0,8).map((url,i) => (
              <div key={i}>
                <div style={{ fontSize:'.7rem', color:'var(--muted)', marginBottom:3, fontWeight:700 }}>Cell {i+1}</div>
                <input value={url} onChange={e => { const arr=[...form.matrixImages]; arr[i]=e.target.value; setForm(f=>({...f,matrixImages:arr})) }} placeholder="https://…"
                  style={{ width:'100%', background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:8, padding:'6px 8px', color:'var(--text)', fontSize:'.78rem', outline:'none' }}/>
                {url.trim() && <img src={url} alt={`Cell ${i+1}`} style={{ marginTop:4, height:50, width:'100%', objectFit:'contain', borderRadius:6, border:'1px solid var(--border)' }} onError={e=>{e.target.style.display='none'}}/>}
              </div>
            ))}
          </div>
        </div>
      )}
      {VISUAL_TYPES.includes(form.type) && (
        <div className={styles.field}>
          <label>Option Images * — click radio to mark correct ✓</label>
          {form.optionImages.slice(0,4).map((url,i) => (
            <div key={i} style={{ marginBottom:12, background:'var(--surface)', borderRadius:10, padding:'10px 12px', border:`1.5px solid ${form.correctOptions[0]===i?'var(--success)':'var(--border)'}` }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                <input type="radio" name="correctImg" checked={form.correctOptions[0]===i} onChange={() => setForm(f => ({...f, correctOptions:[i]}))} style={{ width:16, height:16, flexShrink:0, cursor:'pointer' }}/>
                <span style={{ fontWeight:700, fontSize:'.85rem', color:form.correctOptions[0]===i?'var(--success)':'var(--muted)' }}>Option {String.fromCharCode(65+i)} {form.correctOptions[0]===i?'✓ (Correct)':''}</span>
              </div>
              <ImageUrlInput value={url} onChange={e => { const arr=[...form.optionImages]; arr[i]=e.target.value; setForm(f=>({...f,optionImages:arr})) }} placeholder={`https://example.com/option${String.fromCharCode(65+i).toLowerCase()}.png`}/>
              {url.trim() && <img src={url} alt={`Option ${String.fromCharCode(65+i)}`} style={{ marginTop:8, maxHeight:80, maxWidth:'100%', objectFit:'contain', borderRadius:8, border:'1px solid var(--border)' }} onError={e=>{e.target.style.display='none'}}/>}
            </div>
          ))}
        </div>
      )}

      {/* MCQ options */}
      {form.type==='mcq' && (
        <div className={styles.field}>
          <label>Options — click radio to mark correct ✓</label>
          {form.options.map((opt,i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
              <input type="radio" name="correct" checked={form.correctOptions[0]===i} onChange={() => setForm(f => ({...f, correctOptions:[i]}))} style={{ width:16, height:16, flexShrink:0 }}/>
              <input value={opt} onChange={e => { const o=[...form.options]; o[i]=e.target.value; setForm(f=>({...f,options:o})) }} placeholder={`Option ${String.fromCharCode(65+i)}`}
                style={{ flex:1, background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:10, padding:'9px 12px', color:'var(--text)', outline:'none' }}/>
              {form.correctOptions[0]===i && <span style={{ color:'var(--success)', fontWeight:700, fontSize:'.85rem' }}>✓</span>}
            </div>
          ))}
        </div>
      )}
      {form.type==='image_mcq' && (
        <div className={styles.field}>
          <label>Options — click radio to mark correct ✓</label>
          {form.options.map((opt,i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
              <input type="radio" name="correct" checked={form.correctOptions[0]===i} onChange={() => setForm(f => ({...f, correctOptions:[i]}))} style={{ width:16, height:16, flexShrink:0 }}/>
              <input value={opt} onChange={e => { const o=[...form.options]; o[i]=e.target.value; setForm(f=>({...f,options:o})) }} placeholder={`Option ${String.fromCharCode(65+i)}`}
                style={{ flex:1, background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:10, padding:'9px 12px', color:'var(--text)', outline:'none' }}/>
            </div>
          ))}
        </div>
      )}

      {/* Options shared by synonym_antonym, passage types, DI, code MCQ */}
      {(form.type==='synonym_antonym' || PASSAGE_TYPES.includes(form.type) || DI_TYPES.includes(form.type) || CODE_MCQ_TYPES.includes(form.type)) && (
        <div className={styles.field}>
          <label>{PASSAGE_TYPES.includes(form.type) ? 'First Question Options *' : 'Options *'} — click radio to mark correct ✓</label>
          {form.options.map((opt,i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
              <input type="radio" name="correct" checked={form.correctOptions[0]===i} onChange={() => setForm(f => ({...f, correctOptions:[i]}))} style={{ width:16, height:16, flexShrink:0 }}/>
              <input value={opt} onChange={e => { const o=[...form.options]; o[i]=e.target.value; setForm(f=>({...f,options:o})) }} placeholder={`Option ${String.fromCharCode(65+i)}`}
                style={{ flex:1, background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:10, padding:'9px 12px', color:'var(--text)', outline:'none' }}/>
              {form.correctOptions[0]===i && <span style={{ color:'var(--success)', fontWeight:700, fontSize:'.85rem' }}>✓</span>}
            </div>
          ))}

          {/* Sub-question editor for passage and DI grouped types */}
          {!editId && (PASSAGE_TYPES.includes(form.type) || DI_TYPES.includes(form.type)) && (
            <div style={{ marginTop:16 }}>
              <div style={{ fontSize:'.8rem', fontWeight:700, color:'var(--accent)', marginBottom:10 }}>
                Sub-questions ({groupSubQuestions.length}) — each shares the data above
              </div>
              {groupSubQuestions.map((sub, si) => (
                <div key={si} style={{ background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:12, padding:'12px 14px', marginBottom:10 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <span style={{ fontSize:'.8rem', fontWeight:700, color:'var(--muted)' }}>Sub-question {si + 1}</span>
                    <button onClick={() => setGroupSubQuestions(prev => prev.filter((_,i) => i !== si))}
                      style={{ fontSize:'.75rem', padding:'3px 8px', borderRadius:6, border:'1px solid var(--fail)', background:'rgba(255,71,87,.08)', color:'var(--fail)', cursor:'pointer' }}>
                      Remove
                    </button>
                  </div>
                  <textarea value={sub.question}
                    onChange={e => { const val=e.target.value; setGroupSubQuestions(prev => prev.map((s,i) => i===si ? {...s, question:val} : s)) }}
                    placeholder={`Sub-question ${si+1} text…`} rows={2}
                    style={{ width:'100%', background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:9, padding:'8px 12px', color:'var(--text)', fontSize:'.85rem', outline:'none', resize:'vertical', marginBottom:8 }}/>
                  {sub.options.map((opt, oi) => (
                    <div key={oi} style={{ display:'flex', gap:8, marginBottom:6, alignItems:'center' }}>
                      <input type="radio" checked={sub.correctOptions[0]===oi}
                        onChange={() => setGroupSubQuestions(prev => prev.map((s,i) => i===si ? {...s, correctOptions:[oi]} : s))}
                        style={{ width:14, height:14, flexShrink:0 }}/>
                      <input value={opt}
                        onChange={e => { const val=e.target.value; setGroupSubQuestions(prev => prev.map((s,i) => { if (i!==si) return s; const opts=[...s.options]; opts[oi]=val; return {...s, options:opts} })) }}
                        placeholder={`Option ${String.fromCharCode(65+oi)}`}
                        style={{ flex:1, background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:9, padding:'7px 10px', color:'var(--text)', fontSize:'.83rem', outline:'none' }}/>
                      {sub.correctOptions[0]===oi && <span style={{ color:'var(--success)', fontWeight:700, fontSize:'.82rem' }}>✓</span>}
                    </div>
                  ))}
                  <input value={sub.explanation||''}
                    onChange={e => { const val=e.target.value; setGroupSubQuestions(prev => prev.map((s,i) => i===si ? {...s, explanation:val} : s)) }}
                    placeholder="Explanation (optional)"
                    style={{ width:'100%', background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:9, padding:'7px 12px', color:'var(--text)', fontSize:'.82rem', outline:'none', marginTop:4 }}/>
                </div>
              ))}
              <button onClick={() => setGroupSubQuestions(prev => [...prev, {question:'', options:['','','',''], correctOptions:[0], explanation:'', hint:''}])}
                style={{ fontSize:'.82rem', padding:'7px 16px', borderRadius:9, border:'1.5px dashed var(--accent)', background:'rgba(99,102,241,.05)', color:'var(--accent)', cursor:'pointer', width:'100%' }}>
                + Add Sub-question
              </button>
            </div>
          )}
        </div>
      )}

      {/* Multi-correct */}
      {form.type==='multi_correct' && (
        <div className={styles.field}>
          <label>Options — tick ALL correct answers ✓</label>
          {form.options.map((opt,i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
              <input type="checkbox" checked={(form.correctOptions||[]).includes(i)} onChange={() => { const cur=form.correctOptions||[]; setForm(f=>({...f,correctOptions:cur.includes(i)?cur.filter(x=>x!==i):[...cur,i]})) }} style={{ width:16, height:16, flexShrink:0 }}/>
              <input value={opt} onChange={e => { const o=[...form.options]; o[i]=e.target.value; setForm(f=>({...f,options:o})) }} placeholder={`Option ${String.fromCharCode(65+i)}`}
                style={{ flex:1, background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:10, padding:'9px 12px', color:'var(--text)', outline:'none' }}/>
              {(form.correctOptions||[]).includes(i) && <span style={{ color:'var(--success)', fontWeight:700, fontSize:'.85rem' }}>✓</span>}
            </div>
          ))}
        </div>
      )}

      {/* True/False */}
      {form.type==='true_false' && (
        <div className={styles.field}>
          <label>Correct Answer</label>
          <select value={form.correctOptions[0]??0} onChange={e => setForm(f => ({...f, correctOptions:[+e.target.value]}))}>
            <option value={0}>True</option><option value={1}>False</option>
          </select>
        </div>
      )}

      {/* Text / Fill blank */}
      {(form.type==='text'||form.type==='fill_blank') && (
        <>
          <div className={styles.field}>
            <label>Correct Answer *</label>
            <input value={form.correctAnswer} onChange={e => setForm(f => ({...f, correctAnswer:e.target.value}))} placeholder="Main correct answer"/>
          </div>
          <div className={styles.field}>
            <label>Also Accept <span style={{ color:'var(--muted)', fontWeight:400, fontSize:'.76rem' }}>(comma-separated)</span></label>
            <input value={form.acceptedAnswers} onChange={e => setForm(f => ({...f, acceptedAnswers:e.target.value}))} placeholder="e.g. alt1, alt2"/>
          </div>
        </>
      )}

      {/* Image URL + Formula (for non-special types) */}
      {!VISUAL_TYPES.includes(form.type) && form.type!=='image_mcq' && !VERBAL_TYPES.includes(form.type) && !DI_TYPES.includes(form.type) && !CODE_TYPES.includes(form.type) && (
        <div className={styles.twoFields}>
          <div className={styles.field}>
            <label>Image URL <span style={{ color:'var(--muted)', fontWeight:400, fontSize:'.76rem' }}>(optional)</span></label>
            <input value={form.imageUrl} onChange={e => setForm(f => ({...f, imageUrl:e.target.value}))} placeholder="https://…"/>
          </div>
          <div className={styles.field}>
            <label>Formula <span style={{ color:'var(--muted)', fontWeight:400, fontSize:'.76rem' }}>(optional LaTeX)</span></label>
            <input value={form.formulaText} onChange={e => setForm(f => ({...f, formulaText:e.target.value}))} placeholder="x^2 + y^2 = z^2"/>
          </div>
        </div>
      )}

      {/* Hint & Explanation */}
      <div className={styles.twoFields}>
        <div className={styles.field}>
          <label>Hint (during play)</label>
          <input value={form.hint} onChange={e => setForm(f => ({...f, hint:e.target.value}))} placeholder="Optional hint"/>
        </div>
        <div className={styles.field}>
          <label>Explanation (after answer)</label>
          <input value={form.explanation} onChange={e => setForm(f => ({...f, explanation:e.target.value}))} placeholder="Optional explanation"/>
        </div>
      </div>

      {/* Points & Difficulty */}
      <div className={styles.twoFields}>
        <div className={styles.field}>
          <label>Points</label>
          <input type="number" min={10} max={1000} step={10} value={form.points} onChange={e => setForm(f => ({...f, points:+e.target.value}))}/>
        </div>
        <div className={styles.field}>
          <label>Difficulty</label>
          <select value={form.difficulty} onChange={e => setForm(f => ({...f, difficulty:e.target.value}))}>
            {['Easy','Medium','Hard','Expert'].map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
      <div className={styles.twoFields}>
        <div className={styles.field}>
          <label>Tags (comma-separated)</label>
          <input value={form.tags} onChange={e => setForm(f => ({...f, tags:e.target.value}))} placeholder="e.g. DI, charts"/>
        </div>
        <div className={styles.field}>
          <label>Status</label>
          <select value={form.isActive} onChange={e => setForm(f => ({...f, isActive:e.target.value==='true'}))}>
            <option value="true">Active</option><option value="false">Hidden</option>
          </select>
        </div>
      </div>

      <div className={styles.submitBtnRow}>
        <button className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
        <button className={styles.saveBtn} onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : editId ? 'Update Question' : 'Add Question'}
        </button>
      </div>
    </div>
  )
}