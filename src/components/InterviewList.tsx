import { useState } from 'react'
import InterviewCard from './InterviewCard'
import { QUESTIONS } from '../data/questions'
import type { Interview } from '../lib/types'

interface Props {
  interviews: Interview[]
  onSelect: (id: string) => void
}

export default function InterviewList({ interviews, onSelect }: Props) {
  const [questionIndex, setQuestionIndex] = useState(1)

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

  const prev = () => setQuestionIndex(i => i <= 1 ? QUESTIONS.length - 1 : i - 1)
  const next = () => setQuestionIndex(i => i >= QUESTIONS.length - 1 ? 1 : i + 1)

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-3 pt-3 pb-1">
        <button
          onClick={prev}
          className="p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 flex-shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
          </svg>
        </button>
        <p className="text-xs text-slate-400 flex-1 text-center leading-tight">
          {QUESTIONS[questionIndex]}
        </p>
        <button
          onClick={next}
          className="p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 flex-shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      <div className="flex flex-col gap-2 p-3 overflow-y-auto flex-1">
        {sorted.map(interview => (
          <InterviewCard
            key={interview.id}
            interview={interview}
            questionIndex={questionIndex}
            onClick={() => onSelect(interview.id)}
          />
        ))}
      </div>
    </div>
  )
}
