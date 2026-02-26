import { useState, useEffect, useCallback, useRef } from 'react'
import MapView from './components/MapView'
import InterviewList from './components/InterviewList'
import InterviewForm from './components/InterviewForm'
import InterviewDetail from './components/InterviewDetail'
import { getAllInterviews, importInterviews, exportInterviews } from './lib/db'
import type { Interview } from './lib/types'

type ActiveView = 'none' | 'form' | 'detail'

export default function App() {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [activeView, setActiveView] = useState<ActiveView>('none')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingInterview, setEditingInterview] = useState<Interview | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getAllInterviews().then(setInterviews)
  }, [])

  const selectedInterview = interviews.find(iv => iv.id === selectedId)

  const handleSave = useCallback((interview: Interview) => {
    setInterviews(prev => {
      const idx = prev.findIndex(iv => iv.id === interview.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = interview
        return next
      }
      return [...prev, interview]
    })
    setActiveView('none')
    setEditingInterview(null)
  }, [])

  const handleEdit = useCallback((id: string) => {
    const interview = interviews.find(iv => iv.id === id)
    if (interview) {
      setEditingInterview(interview)
      setActiveView('form')
      setSelectedId(null)
    }
  }, [interviews])

  const handleSelectInterview = useCallback((id: string) => {
    setSelectedId(id)
    setActiveView('detail')
  }, [])

  const handleDelete = useCallback((id: string) => {
    setInterviews(prev => prev.filter(iv => iv.id !== id))
    setActiveView('none')
    setSelectedId(null)
  }, [])

  async function handleExport() {
    const data = await exportInterviews()
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `interviews-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!Array.isArray(data)) {
        alert('Invalid file format: expected an array of interviews.')
        return
      }
      const count = await importInterviews(data)
      const all = await getAllInterviews()
      setInterviews(all)
      alert(`Imported ${count} new interview${count !== 1 ? 's' : ''}.`)
    } catch {
      alert('Failed to import file. Make sure it is a valid JSON export.')
    }
    if (importRef.current) importRef.current.value = ''
  }

  return (
    <div className="h-full flex flex-col bg-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-slate-800 flex-shrink-0">
        <h1 className="text-lg font-bold text-sky-400 tracking-tight">
          World Interview Explorer
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="px-3 py-2 text-sm bg-slate-700 rounded-lg text-slate-300 hover:text-white active:scale-[0.98] transition-transform"
            aria-label="Export interviews"
            style={{ minHeight: 44, minWidth: 44 }}
          >
            Export
          </button>
          <button
            onClick={() => importRef.current?.click()}
            className="px-3 py-2 text-sm bg-slate-700 rounded-lg text-slate-300 hover:text-white active:scale-[0.98] transition-transform"
            aria-label="Import interviews"
            style={{ minHeight: 44, minWidth: 44 }}
          >
            Import
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => { setEditingInterview(null); setActiveView('form') }}
            className="w-11 h-11 flex items-center justify-center bg-sky-500 rounded-xl text-white text-2xl font-bold active:scale-[0.95] transition-transform"
            aria-label="New interview"
          >
            +
          </button>
        </div>
      </header>

      {/* Main content - responsive layout */}
      <main className="flex-1 min-h-0 flex flex-col landscape:flex-row">
        {/* Map */}
        <div className="h-[55vh] landscape:h-full landscape:flex-1">
          <MapView
            interviews={interviews}
            onSelectInterview={handleSelectInterview}
          />
        </div>

        {/* Interview list sidebar */}
        <div className="flex-1 landscape:w-[350px] landscape:flex-none border-t landscape:border-t-0 landscape:border-l border-slate-700 min-h-0">
          <InterviewList
            interviews={interviews}
            onSelect={handleSelectInterview}
          />
        </div>
      </main>

      {/* Overlays */}
      {activeView === 'form' && (
        <InterviewForm
          onSave={handleSave}
          onClose={() => { setActiveView('none'); setEditingInterview(null) }}
          interview={editingInterview ?? undefined}
        />
      )}

      {activeView === 'detail' && selectedInterview && (
        <InterviewDetail
          interview={selectedInterview}
          onClose={() => { setActiveView('none'); setSelectedId(null) }}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      )}
    </div>
  )
}
