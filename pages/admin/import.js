// pages/admin/import.js
// Bulk Import — validate then confirm JSON/CSV
// Wired to: /api/admin/questions/bulk/*

import { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  validateJsonImport, validateCsvImport,
  confirmJsonImport, confirmCsvImport,
  downloadJsonTemplate, downloadCsvTemplate,
} from '../../services/adminService';
import styles from '../../styles/admin/Import.module.css';

function getDisplayType(q) {
  return q.questionType || q.arrangementType || "UNKNOWN";
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function QuestionPreviewModal({ question, onClose }) {
  if (!question) return null;

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderLeft}>
            <span className={styles.reviewTypeBadge}>{getDisplayType(question)}</span>
            <span className={styles.reviewDifficulty}>{question.difficultyLevel}</span>
            <span className={styles.modalExam}>{question.examCategory} · {question.examType}</span>
          </div>
          <button className={styles.modalCloseBtn} onClick={onClose}>✕</button>
        </div>

        {/* Scrollable body */}
        <div className={styles.modalBody}>

          {/* Question Text */}
          <div className={styles.modalSection}>
            <div className={styles.modalSectionTitle}>Question</div>
            <div className={styles.modalQuestionText}>{question.questionText}</div>
          </div>

          {/* Meta */}
          <div className={styles.modalMeta}>
            <span><b>Subject:</b> {question.subject}</span>
            {question.topic && <span><b>Topic:</b> {question.topic}</span>}
            <span><b>Marks:</b> {question.marks ?? 1}</span>
            <span><b>Negative:</b> -{question.negativeMarks ?? 0}</span>
            {question.hint && <span><b>Hint:</b> {question.hint}</span>}
          </div>

          {/* Options */}
          {question.options?.length > 0 && (
            <div className={styles.modalSection}>
              <div className={styles.modalSectionTitle}>Options</div>
              <div className={styles.modalOptions}>
                {question.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`${styles.modalOption} ${opt.isCorrect ? styles.modalOptionCorrect : ''}`}
                  >
                    <span className={styles.modalOptionLetter}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span>{opt.optionText}</span>
                    {opt.isCorrect && <span className={styles.modalCorrectTag}>✓ Correct</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Explanation Layer 1 */}
          {question.questionExplanation && (
            <div className={styles.modalSection}>
              <div className={styles.modalSectionTitle}>Explanation</div>
              <div className={styles.modalExplGrid}>
                {question.questionExplanation.whatIsAsked && (
                  <div className={styles.modalExplItem}>
                    <div className={styles.modalExplLabel}>What is Asked</div>
                    <div className={styles.modalExplValue}>{question.questionExplanation.whatIsAsked}</div>
                  </div>
                )}
                {question.questionExplanation.whatIsGiven && (
                  <div className={styles.modalExplItem}>
                    <div className={styles.modalExplLabel}>What is Given</div>
                    <div className={styles.modalExplValue}>{question.questionExplanation.whatIsGiven}</div>
                  </div>
                )}
                {question.questionExplanation.whatApproach && (
                  <div className={styles.modalExplItem}>
                    <div className={styles.modalExplLabel}>Approach</div>
                    <div className={styles.modalExplValue}>{question.questionExplanation.whatApproach}</div>
                  </div>
                )}
                {question.questionExplanation.howToSolve && (
                  <div className={`${styles.modalExplItem} ${styles.modalExplFull}`}>
                    <div className={styles.modalExplLabel}>How to Solve</div>
                    <div className={styles.modalExplValue}>{question.questionExplanation.howToSolve}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Explanation Layer 2 — Methods */}
          {question.questionExplanation?.methods?.length > 0 && (
            <div className={styles.modalSection}>
              <div className={styles.modalSectionTitle}>Solution Methods</div>
              <div className={styles.modalMethods}>
                {question.questionExplanation.methods.map((m, i) => (
                  <div key={i} className={styles.modalMethod}>
                    <div className={styles.modalMethodTitle}>
                      <span className={styles.modalMethodNum}>{m.displayOrder}</span>
                      {m.title}
                    </div>
                    <div className={styles.modalMethodDesc}>{m.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default function BulkImportPage() {
  const [fileType, setFileType] = useState('json');
  const [file, setFile] = useState(null);
  const [step, setStep] = useState('idle'); // idle | validating | validated | importing | done
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [validRows, setValidRows] = useState([]);
  const [previewQuestion, setPreviewQuestion] = useState(null);

  const handleValidate = async () => {
    if (!file) { setError('Please select a file first'); return; }
    setStep('validating'); setError(null); setReport(null); setValidRows([]);
    try {
      // Parse file locally to get raw questions for review panel
      const text = await file.text();
      const allRows = fileType === 'json'
        ? JSON.parse(text)
        : null; // CSV parsing handled by backend only

      const res = fileType === 'json'
        ? await validateJsonImport(file)
        : await validateCsvImport(file);

      const reportData = res.data?.data;
      setReport(reportData);
      setStep('validated');

      // Build valid rows for review panel (JSON only — CSV is flat/backend-parsed)
      if (allRows && Array.isArray(allRows)) {
        const failedNums = new Set(
          (reportData?.failedRows || []).map(r => r.rowNumber - 1)
        );
        const valid = allRows
          .map((row, i) => ({ ...row, _rowIndex: i }))
          .filter((_, i) => !failedNums.has(i));
        setValidRows(valid);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Validation failed');
      setStep('idle');
    }
  };

  const handleConfirm = async () => {
    if (!file) return;
    setStep('importing'); setError(null);
    try {
      let res;
      if (fileType === 'json') {
        // Re-build file from remaining validRows after deletions
const cleanRows = validRows.map(({ _rowIndex, ...row }) => {
  const newRow = { ...row };

  // 🔥 Fix for arrangement questions
  if (
    newRow.questionType === "SENTENCE_ARRANGEMENT" ||
    newRow.questionType === "PARA_JUMBLE"
  ) {
    newRow.arrangementType = newRow.questionType;
    delete newRow.questionType; // 🚨 REQUIRED
  }

  return newRow;
});
const blob = new Blob([JSON.stringify(cleanRows)], { type: 'application/json' });  
      const trimmedFile = new File([blob], file.name, { type: 'application/json' });
        res = await confirmJsonImport(trimmedFile);
      } else {
        res = await confirmCsvImport(file);
      }
      setReport(res.data?.data);
      setStep('done');
    } catch (err) {
      setError(err.response?.data?.message || 'Import failed');
      setStep('validated');
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = fileType === 'json'
        ? await downloadJsonTemplate()
        : await downloadCsvTemplate();
      downloadBlob(res.data, `bulk_import_template.${fileType}`);
    } catch { alert('Template download failed'); }
  };

  const reset = () => {
    setFile(null); setStep('idle'); setReport(null); setError(null); setValidRows([]);
  };

  return (

    <AdminLayout title="Bulk Import">
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Bulk Question Import</h2>
          <p className={styles.pageSub}>Upload JSON or CSV to import many questions at once</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className={styles.steps}>
        {['Select File', 'Validate', 'Review', 'Import'].map((s, i) => {
          const active = i === 0 ? ['idle', 'validating', 'validated', 'importing', 'done'].includes(step)
            : i === 1 ? ['validating', 'validated', 'importing', 'done'].includes(step)
              : i === 2 ? ['validated', 'importing', 'done'].includes(step)
                : step === 'done';
          return (
            <div key={s} className={`${styles.step} ${active ? styles.stepActive : ''}`}>
              <span className={styles.stepNum}>{i + 1}</span>
              <span className={styles.stepLabel}>{s}</span>
              {i < 3 && <span className={styles.stepLine} />}
            </div>
          );
        })}
      </div>

      <div className={styles.body}>
        {/* Left: controls */}
        <div className={styles.controls}>
          {/* File type tabs */}
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${fileType === 'json' ? styles.tabActive : ''}`}
              onClick={() => { setFileType('json'); reset(); }}
            >📄 JSON</button>
            <button
              className={`${styles.tab} ${fileType === 'csv' ? styles.tabActive : ''}`}
              onClick={() => { setFileType('csv'); reset(); }}
            >📊 CSV</button>
          </div>

          {/* Upload */}
          <div className={styles.uploadZone}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setFile(f); reset(); setStep('idle'); } }}
          >
            {file ? (
              <div className={styles.fileInfo}>
                <span className={styles.fileIcon}>📎</span>
                <span className={styles.fileName}>{file.name}</span>
                <span className={styles.fileSize}>{(file.size / 1024).toFixed(1)} KB</span>
                <button className={styles.clearFile} onClick={reset}>✕</button>
              </div>
            ) : (
              <label className={styles.uploadLabel}>
                <span className={styles.uploadIcon}>☁️</span>
                <span>Drop .{fileType} file here or <u>browse</u></span>
                <input
                  type="file"
                  accept={fileType === 'json' ? '.json' : '.csv'}
                  onChange={e => { setFile(e.target.files[0]); setStep('idle'); }}
                  hidden
                />
              </label>
            )}
          </div>

          {/* Download template */}
          <button className={styles.templateBtn} onClick={handleDownloadTemplate}>
            ⬇️ Download {fileType.toUpperCase()} Template
          </button>

          {/* Actions */}
          {error && <div className={styles.errorBox}>⚠️ {error}</div>}

          {step === 'idle' && (
            <button className={styles.primaryBtn} onClick={handleValidate} disabled={!file}>
              🔍 Validate File
            </button>
          )}

          {step === 'validating' && (
            <button className={styles.primaryBtn} disabled>
              <span className={styles.spinner} /> Validating…
            </button>
          )}

          {step === 'validated' && report && (
            <>
              <div className={`${styles.validResult} ${report.failedCount === 0 ? styles.validOk : styles.validWarn}`}>
                {report.failedCount === 0
                  ? `✅ All ${report.totalSubmitted} questions are valid`
                  : `⚠️ ${report.failedCount} of ${report.totalSubmitted} have errors`}
              </div>
              {report.failedCount === 0 ? (
                <button className={styles.primaryBtn} onClick={handleConfirm}>
                  📥 Confirm Import ({report.successCount} questions)
                </button>
              ) : (
                <button className={styles.secondaryBtn} onClick={reset}>Fix & Re-upload</button>
              )}
            </>
          )}

          {step === 'importing' && (
            <button className={styles.primaryBtn} disabled>
              <span className={styles.spinner} /> Importing…
            </button>
          )}

          {step === 'done' && (
            <div className={styles.doneBox}>
              <div className={styles.doneIcon}>🎉</div>
              <div className={styles.doneTitle}>Import Complete!</div>
              <div className={styles.doneSub}>
                {report?.successCount} imported · {report?.failedCount} failed
              </div>
              <button className={styles.secondaryBtn} onClick={reset} style={{ marginTop: 12 }}>
                Import Another File
              </button>
            </div>
          )}
        </div>

        {/* Right: report */}
        <div className={styles.reportPanel}>
          {!report && (
            <div className={styles.reportEmpty}>
              <span className={styles.reportEmptyIcon}>📋</span>
              <span>Validation report will appear here</span>
            </div>
          )}

          {report && (
            <>
              <div className={styles.reportStats}>
                <div className={styles.reportStat}>
                  <div className={styles.reportStatNum}>{report.totalSubmitted}</div>
                  <div className={styles.reportStatLabel}>Total</div>
                </div>
                <div className={`${styles.reportStat} ${styles.reportStatGreen}`}>
                  <div className={styles.reportStatNum}>{report.successCount}</div>
                  <div className={styles.reportStatLabel}>Valid</div>
                </div>
                <div className={`${styles.reportStat} ${styles.reportStatRed}`}>
                  <div className={styles.reportStatNum}>{report.failedCount}</div>
                  <div className={styles.reportStatLabel}>Failed</div>
                </div>
              </div>

              {report.failedRows && report.failedRows.length > 0 && (
                <div className={styles.failedList}>
                  <div className={styles.failedTitle}>Failed Rows</div>
                  {report.failedRows.map((row, i) => (
                    <div key={i} className={styles.failedRow}>
                      <span className={styles.failedRowNum}>Row {row.rowNumber || i + 1}</span>
                      <span className={styles.failedRowMsg}>{row.errorMessage || row.error || JSON.stringify(row)}</span>
                    </div>
                  ))}
                </div>
              )}

              {report.importedIds && report.importedIds.length > 0 && (
                <div className={styles.importedIds}>
                  <div className={styles.failedTitle}>Imported IDs</div>
                  <div className={styles.idList}>
                    {report.importedIds.map(id => (
                      <span key={id} className={styles.idBadge}>#{id}</span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Bottom Review Panel — valid questions */}
      {validRows.length > 0 && step !== 'done' && (
        <div className={styles.reviewPanel}>
          <div className={styles.reviewHeader}>
            <span className={styles.reviewTitle}>
              ✅ Valid Questions for Import
              <span className={styles.reviewCount}>{validRows.length} questions</span>
            </span>
          </div>
          <div className={styles.reviewGrid}>
            {validRows.map((row, i) => (
              
              <div key={row._rowIndex} className={styles.reviewCard}>
                <div className={styles.reviewCardTop}>
                  <span className={styles.reviewTypeBadge}>{getDisplayType(question)}</span>
                  <span className={styles.reviewDifficulty}>{row.difficultyLevel}</span>
                  <button
                    className={styles.reviewPreviewBtn}
                    onClick={() => setPreviewQuestion(row)}
                    title="Preview question"
                  >👁 Preview</button>
                  <button
                    className={styles.reviewDeleteBtn}
                    onClick={() => setValidRows(prev => prev.filter((_, idx) => idx !== i))}
                    title="Remove from import"
                  >✕</button>
                </div>
                <div className={styles.reviewCardText}>
                  {row.questionText?.length > 100
                    ? row.questionText.substring(0, 100) + '…'
                    : row.questionText}
                </div>
                <div className={styles.reviewCardMeta}>
                  <span>{row.subject}{row.topic ? ` › ${row.topic}` : ''}</span>
                  <span>Marks: {row.marks ?? 1} · -{row.negativeMarks ?? 0}</span>
                  {row.options && <span>{row.options.length} options</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <QuestionPreviewModal
        question={previewQuestion}
        onClose={() => setPreviewQuestion(null)}
      />

    </AdminLayout>
  );


}