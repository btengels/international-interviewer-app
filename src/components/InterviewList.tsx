import InterviewCard from './InterviewCard'
import type { Interview } from '../lib/types'

interface Props {
  interviews: Interview[]
  onSelect: (id: string) => void
}

export default function InterviewList({ interviews, onSelect }: Props) {
  const sorted = [...interviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 px-4">
        <span className="text-4xl mb-3">🌍</span>
        <p className="text-center">No interviews yet. Tap + to start your first one!</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 p-3 overflow-y-auto h-full">
      {sorted.map(interview => (
        <InterviewCard
          key={interview.id}
          interview={interview}
          onClick={() => onSelect(interview.id)}
        />
      ))}
    </div>
  )
}
