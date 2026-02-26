import { useState } from 'react'
import { QUESTIONS } from '../data/questions'
import { COUNTRIES } from '../data/countries'
import { deleteInterview } from '../lib/db'
import type { Interview } from '../lib/types'

interface Props {
  interview: Interview
  onClose: () => void
  onDelete: (id: string) => void
  onEdit: (id: string) => void
}

export default function InterviewDetail({ interview, onClose, onDelete, onEdit }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const country = COUNTRIES.find(c => c.name === interview.country)

  async function handleDelete() {
    if (deleting) return
    setDeleting(true)
    await deleteInterview(interview.id)
    onDelete(interview.id)
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-fade-scale-in"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-label={`Interview with ${interview.name}`}
      >
        {/* Header */}
        <div className="flex items-start gap-4 p-5 border-b border-slate-700">
          {interview.photo ? (
            <img
              src={interview.photo}
              alt={interview.name}
              className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-slate-700 flex items-center justify-center flex-shrink-0 text-3xl">
              👤
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold">{interview.name}</h2>
            <p className="text-slate-400 flex items-center gap-2 mt-1">
              {country && <span className="text-lg">{country.flag}</span>}
              {interview.country}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {new Date(interview.createdAt).toLocaleDateString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-2xl leading-none p-1"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Q&A */}
        <div className="p-5 space-y-5">
          {QUESTIONS.map((q, i) => (
            <div key={i}>
              <p className="text-sm text-sky-400 font-medium mb-1">{q}</p>
              <p className="text-slate-200">
                {interview.answers[i] || <span className="text-slate-500 italic">No answer</span>}
              </p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="p-5 border-t border-slate-700 flex items-center justify-between">
          {confirmDelete ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-400">Are you sure?</span>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 rounded-lg text-white text-sm active:scale-[0.98] transition-transform disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Yes, delete'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 bg-slate-700 rounded-lg text-slate-300 text-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 text-red-400 hover:text-red-300 text-sm"
            >
              Delete Interview
            </button>
          )}
          {!confirmDelete && (
            <button
              onClick={() => onEdit(interview.id)}
              className="px-4 py-2 bg-sky-500 rounded-lg text-white text-sm active:scale-[0.98] transition-transform"
            >
              Edit
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
