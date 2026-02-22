import { useRef, useState } from 'react'
import { compressPhoto } from '../lib/compressPhoto'

interface Props {
  onCapture: (dataUrl: string | null) => void
}

export default function PhotoCapture({ onCapture }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    try {
      const dataUrl = await compressPhoto(file)
      setPreview(dataUrl)
    } catch {
      setPreview(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />

      {preview ? (
        <div className="flex flex-col items-center gap-4">
          <img
            src={preview}
            alt="Preview"
            className="w-48 h-48 rounded-xl object-cover border-2 border-sky-400"
          />
          <div className="flex gap-3">
            <button
              onClick={() => {
                setPreview(null)
                if (inputRef.current) inputRef.current.value = ''
              }}
              className="px-5 py-3 bg-slate-700 rounded-lg text-slate-200 active:scale-[0.98] transition-transform"
            >
              Retake
            </button>
            <button
              onClick={() => onCapture(preview)}
              className="px-5 py-3 bg-sky-500 rounded-lg text-white font-medium active:scale-[0.98] transition-transform"
            >
              Use Photo
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="w-48 h-48 rounded-xl bg-slate-700 flex items-center justify-center border-2 border-dashed border-slate-500">
            {loading ? (
              <span className="text-slate-400">Processing...</span>
            ) : (
              <span className="text-5xl text-slate-500">📷</span>
            )}
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            className="px-6 py-3 bg-sky-500 rounded-lg text-white font-medium text-lg active:scale-[0.98] transition-transform"
            disabled={loading}
          >
            Take Photo
          </button>
          <button
            onClick={() => onCapture(null)}
            className="text-slate-400 underline"
          >
            Skip photo
          </button>
        </div>
      )}
    </div>
  )
}
