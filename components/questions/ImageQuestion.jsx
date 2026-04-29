import styles from './questions.module.css'
import { LETTERS, parseJSON, QuestionMeta } from '../../utils/questionHelpers'

export default function ImageQuestion({
  question, selectedAnswer, onAnswer, isMarked, onMark, showResult = false,
}) {
  if (!question) return null

  const type = (question.type || '').toLowerCase()
  const imgQ = question.imageQuestion || question

  // Option images: from optionImages array, optionImagesJson, or optionImages string
  const optionImages = question.optionImages
    || parseJSON(imgQ.optionImagesJson || imgQ.optionImages || '[]', [])

    console.log('Full question:', JSON.stringify(question, null, 2))

  // Supporting/series images: for pattern_matrix, figure_series
  const supportingImages = question.seriesImages
    || parseJSON(imgQ.supportingImagesJson || imgQ.seriesImages || '[]', [])

  // Matrix images (8 cells for 3x3, last = ?)
  const matrixImages = question.matrixImages
    || parseJSON(imgQ.matrixImages || '[]', [])

  const correctIndex = imgQ.correctOptionIndex ?? imgQ.correctIndex ?? question.correctOptions?.[0] ?? -1

  const getClass = (i) => {
    if (!showResult) return `${styles.imgOption} ${selectedAnswer === i ? styles.imgOptionSelected : ''}`
    if (i === correctIndex) return `${styles.imgOption} ${styles.imgOptionCorrect}`
    if (i === selectedAnswer && i !== correctIndex) return `${styles.imgOption} ${styles.imgOptionWrong}`
    return styles.imgOption
  }

  console.log('ImageQuestion debug:', {
  type,
  mainImageUrl: imgQ.mainImageUrl,
  imageUrl: question.imageUrl,
  optionImages,
  supportingImages,
  matrixImages,
  rawQuestion: question
})

  // ── Pattern Matrix 3×3 ──
  const renderMatrix = () => {
    const cells = matrixImages.length > 0 ? matrixImages : supportingImages
    return (
      <div>
        <div className={styles.matrixGrid}>
          {cells.slice(0, 8).map((img, i) => (
            <div key={i} className={styles.matrixCell}>
              <img src={img} alt={`Cell ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={e => { e.target.style.display = 'none' }} />
            </div>
          ))}
          <div className={styles.matrixCell}>
            <span className={styles.matrixQuestion}>?</span>
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginBottom: 14 }}>
          Select the missing piece from the options below
        </div>
      </div>
    )
  }

  // ── Figure Series ──
  const renderFigureSeries = () => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
        {supportingImages.map((img, i) => (
          <div key={i} style={{
            flexShrink: 0, width: 90, height: 90,
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4,
          }}>
            <img src={img} alt={`Series ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={e => { e.target.style.display = 'none' }} />
          </div>
        ))}
        <div style={{
          flexShrink: 0, width: 90, height: 90,
          background: 'var(--surface)', border: '2px dashed var(--border2)',
          borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, color: 'var(--border2)',
        }}>?</div>
      </div>
    </div>
  )

  const typeLabels = {
    mirror_image:    '🪞 MIRROR IMAGE',
    water_image:     '💧 WATER IMAGE',
    image_options:   '🖼️ IMAGE OPTIONS',
    pattern_matrix:  '🔢 PATTERN MATRIX',
    odd_one_out:     '🔍 ODD ONE OUT',
    figure_series:   '📐 FIGURE SERIES',
    image_mcq:       '🖼️ IMAGE MCQ',
  }

  return (
    <div className={styles.wrap}>
      <QuestionMeta
        question={question} isMarked={isMarked} onMark={onMark} styles={styles}
        extraBadge={<span className={`${styles.badge} ${styles.typeBadge}`}>{typeLabels[type] || '🖼️ IMAGE'}</span>}
      />

      <div className={styles.qText}>{question.questionText || question.question}</div>
      {question.hint && <div className={styles.hint}>💡 {question.hint}</div>}

      {/* Main image (mirror, water, image_mcq) */}
      {(imgQ.mainImageUrl || question.imageUrl) && type !== 'pattern_matrix' && type !== 'figure_series' && (
        <div className={styles.imgWrap}>
          <img src={imgQ.mainImageUrl || question.imageUrl} alt="Question" className={styles.qImg}
            onError={e => { e.target.style.display = 'none' }} />
        </div>
      )}

      {/* Pattern matrix */}
      {type === 'pattern_matrix' && renderMatrix()}

      {/* Figure series */}
      {type === 'figure_series' && renderFigureSeries()}

      {/* Image options (mirror, water, pattern_matrix, figure_series, image_options, odd_one_out) */}
      {optionImages.length > 0 && (
        <div className={styles.imgOptions}>
          {optionImages.map((img, i) => (
            <div key={i} className={getClass(i)} onClick={() => !showResult && onAnswer(i)}>
              <img src={img} alt={`Option ${LETTERS[i]}`} className={styles.imgOptionImg}
                onError={e => { e.target.style.display = 'none' }} />
              <div className={styles.imgOptionLabel}>
                {LETTERS[i]}
                {showResult && i === correctIndex && ' ✅'}
                {showResult && i === selectedAnswer && i !== correctIndex && ' ❌'}
              </div>
            </div>
          ))}
        </div>
      )}

      {showResult && question.explanation && (
        <div className={styles.explanation}>📖 {question.explanation}</div>
      )}
    </div>
  )
}