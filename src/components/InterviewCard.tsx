import { COUNTRIES } from '../data/countries'
import type { Interview } from '../lib/types'

interface Props {
  interview: Interview
  onClick: () => void
  questionIndex?: number
}

export default function InterviewCard({ interview, onClick, questionIndex = 1 }: Props) {
  const country = COUNTRIES.find(c => c.name === interview.country)
  const answer = interview.answers[questionIndex] || ''
  const snippet = answer
    ? answer.slice(0, 80) + (answer.length > 80 ? '...' : '')
    : ''

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-750 rounded-xl border border-slate-700 active:scale-[0.98] transition-transform text-left"
    >
      {interview.photo ? (
        <img
          src={interview.photo}
          alt={interview.name}
          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
        />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0 text-xl">
          👤
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{interview.name}</span>
          {country && <span className="text-lg flex-shrink-0">{country.flag}</span>}
        </div>
        {snippet && (
          <p className="text-sm text-slate-400 truncate">{snippet}</p>
        )}
      </div>
    </button>
  )
}
