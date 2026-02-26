import { useState, useRef, useCallback } from 'react'
import CountrySelect from './CountrySelect'
import PhotoCapture from './PhotoCapture'
import { QUESTIONS } from '../data/questions'
import { COUNTRIES } from '../data/countries'
import { saveInterview } from '../lib/db'
import type { Interview } from '../lib/types'

interface Props {
  onSave: (interview: Interview) => void
  onClose: () => void
  interview?: Interview
}

type Step = 'country' | 'photo' | number // number = question index

export default function InterviewForm({ onSave, onClose, interview }: Props) {
  const [step, setStep] = useState<Step>(interview ? 0 : 'country')
  const [country, setCountry] = useState(interview?.country ?? '')
  const [photo, setPhoto] = useState<string | null>(interview?.photo ?? null)
  const [answers, setAnswers] = useState<string[]>(interview?.answers ?? Array(QUESTIONS.length).fill(''))
  const [saving, setSaving] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const totalSteps = 2 + QUESTIONS.length // country + photo + 10 questions
  const currentStepIndex =
    step === 'country' ? 0 : step === 'photo' ? 1 : 2 + step

  const countryData = COUNTRIES.find(c => c.name === country)

  function goNext() {
    if (step === 'country') setStep('photo')
    else if (step === 'photo') setStep(0)
    else if (typeof step === 'number' && step < QUESTIONS.length - 1) setStep(step + 1)
  }

  function goBack() {
    if (step === 'photo') setStep('country')
    else if (step === 0) setStep('photo')
    else if (typeof step === 'number') setStep(step - 1)
  }

  const handleSave = useCallback(async () => {
    if (saving) return
    setSaving(true)
    try {
      const saved: Interview = {
        id: interview?.id ?? crypto.randomUUID(),
        name: answers[0].trim() || 'Unknown',
        country,
        photo,
        answers,
        createdAt: interview?.createdAt ?? new Date().toISOString(),
      }
      await saveInterview(saved)
      onSave(saved)
    } finally {
      setSaving(false)
    }
  }, [saving, answers, country, photo, onSave])

  const isLastQuestion = typeof step === 'number' && step === QUESTIONS.length - 1

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <button
          onClick={onClose}
          className="px-3 py-2 text-slate-400 hover:text-slate-200 text-lg"
          aria-label="Cancel"
        >
          Cancel
        </button>
        <div className="flex gap-1">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i <= currentStepIndex ? 'bg-sky-400' : 'bg-slate-600'
              }`}
            />
          ))}
        </div>
        <div className="w-16" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {step === 'country' && (
          <div className="max-w-lg mx-auto h-full flex flex-col">
            <h2 className="text-xl font-semibold mb-4">Where are they from?</h2>
            <div className="flex-1 min-h-0">
              <CountrySelect
                onSelect={c => {
                  setCountry(c)
                  setStep('photo')
                }}
              />
            </div>
          </div>
        )}

        {step === 'photo' && (
          <div className="max-w-lg mx-auto">
            <h2 className="text-xl font-semibold mb-2">Take a photo</h2>
            <p className="text-slate-400 mb-6">
              {countryData && `${countryData.flag} `}Interviewing someone from {country}
            </p>
            <PhotoCapture
              onCapture={dataUrl => {
                setPhoto(dataUrl)
                setStep(0)
              }}
            />
          </div>
        )}

        {typeof step === 'number' && (
          <div className="max-w-lg mx-auto">
            <p className="text-sm text-sky-400 mb-2">
              Question {step + 1} of {QUESTIONS.length}
            </p>
            <h2 className="text-xl font-semibold mb-4">{QUESTIONS[step]}</h2>
            <textarea
              ref={textareaRef}
              value={answers[step]}
              onChange={e => {
                const newAnswers = [...answers]
                newAnswers[step] = e.target.value
                setAnswers(newAnswers)
              }}
              placeholder="Type their answer..."
              className="w-full h-40 px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 outline-none focus:ring-2 focus:ring-sky-400 resize-none text-lg"
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Footer navigation */}
      {step !== 'country' && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700">
          <button
            onClick={goBack}
            className="px-5 py-3 bg-slate-700 rounded-lg text-slate-200 active:scale-[0.98] transition-transform min-w-[80px]"
          >
            Back
          </button>
          {isLastQuestion ? (
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-sky-500 rounded-lg text-white font-medium active:scale-[0.98] transition-transform min-w-[80px] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          ) : (
            <button
              onClick={goNext}
              className="px-5 py-3 bg-sky-500 rounded-lg text-white font-medium active:scale-[0.98] transition-transform min-w-[80px]"
            >
              Next
            </button>
          )}
        </div>
      )}
    </div>
  )
}
