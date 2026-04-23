import { LEFT_TABS } from '../constants'
import DescriptionTab    from '../tabs/DescriptionTab'
import { HintsTab }      from '../tabs/HintsTab'
import { EditorialTab }  from '../tabs/EditorialTab'
import { SubmissionsTab } from '../tabs/SubmissionsTab'
import { DiscussionTab } from '../tabs/DiscussionTab'
import { NotesTab }      from '../tabs/NotesTab'

export default function LeftPanel({
  width,
  activeTab,
  onTabChange,
  // tab data props
  question,
  testResults,
  submissions,
  submitted,
  hintText,
  hintLoading,
  notes,
  onNotesChange,
}) {
  const renderTab = () => {
    switch (activeTab) {
      case 'description': return (
        <DescriptionTab
          question={question}
          testResults={testResults}
          submissions={submissions}
        />
      )
      case 'hints': return (
        <HintsTab hintText={hintText} hintLoading={hintLoading} />
      )
      case 'editorial': return (
        <EditorialTab submitted={submitted} explanation={question?.explanation} />
      )
      case 'submissions': return (
        <SubmissionsTab submissions={submissions} />
      )
      case 'discussion': return (
        <DiscussionTab />
      )
      case 'notes': return (
        <NotesTab notes={notes} onNotesChange={onNotesChange} />
      )
      default: return null
    }
  }

  // Build tab labels (with dynamic counts)
  const tabLabels = LEFT_TABS.map(t => {
    if (t.id === 'submissions' && submissions.length > 0) {
      return { ...t, label: `Submissions (${submissions.length})` }
    }
    return t
  })

  return (
    <div className="cp-left" style={{ width }}>
      {/* Tab bar */}
      <div className="cp-tabbar">
        {tabLabels.map(t => (
          <button
            key={t.id}
            className={`cp-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => onTabChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="cp-left-content">
        {renderTab()}
      </div>
    </div>
  )
}