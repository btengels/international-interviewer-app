import { useState, useMemo } from 'react'
import { COUNTRIES } from '../data/countries'

interface Props {
  onSelect: (country: string) => void
}

export default function CountrySelect({ onSelect }: Props) {
  const [filter, setFilter] = useState('')

  const filtered = useMemo(() => {
    const q = filter.toLowerCase()
    return COUNTRIES.filter(c => c.name.toLowerCase().includes(q))
  }, [filter])

  return (
    <div className="flex flex-col h-full">
      <input
        type="text"
        placeholder="Search countries..."
        value={filter}
        onChange={e => setFilter(e.target.value)}
        className="w-full px-4 py-3 bg-slate-700 rounded-lg text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-400 text-lg mb-3"
        autoFocus
      />
      <div className="flex-1 overflow-y-auto -mx-1">
        {filtered.map(c => (
          <button
            key={c.name}
            onClick={() => onSelect(c.name)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700 active:bg-slate-600 rounded-lg transition-colors text-left"
            style={{ minHeight: 52 }}
          >
            <span className="text-2xl">{c.flag}</span>
            <span className="text-lg">{c.name}</span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-slate-400 text-center py-8">No countries found</p>
        )}
      </div>
    </div>
  )
}
