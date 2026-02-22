/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { compressPhoto } from './compressPhoto'

// Mock browser APIs that don't exist in Node
beforeEach(() => {
  // Mock URL.createObjectURL / revokeObjectURL
  vi.stubGlobal('URL', {
    ...globalThis.URL,
    createObjectURL: vi.fn(() => 'blob:mock-url'),
    revokeObjectURL: vi.fn(),
  })
})

describe('compressPhoto', () => {
  it('resolves with a data URL for a valid image', async () => {
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({
        drawImage: vi.fn(),
      })),
      toDataURL: vi.fn(() => 'data:image/jpeg;base64,abc123'),
    }

    vi.stubGlobal('Image', class {
      width = 1600
      height = 1200
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_: string) {
        setTimeout(() => this.onload?.(), 0)
      }
    })

    const origCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') return mockCanvas as unknown as HTMLCanvasElement
      return origCreateElement(tag)
    })

    const file = new File(['fake'], 'photo.jpg', { type: 'image/jpeg' })
    const result = await compressPhoto(file)

    expect(result).toBe('data:image/jpeg;base64,abc123')
    expect(mockCanvas.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.7)

    // Canvas should be scaled down from 1600px to 800px max
    expect(mockCanvas.width).toBe(800)
    expect(mockCanvas.height).toBe(600)
  })

  it('does not upscale small images', async () => {
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({
        drawImage: vi.fn(),
      })),
      toDataURL: vi.fn(() => 'data:image/jpeg;base64,small'),
    }

    vi.stubGlobal('Image', class {
      width = 400
      height = 300
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_: string) {
        setTimeout(() => this.onload?.(), 0)
      }
    })

    const origCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') return mockCanvas as unknown as HTMLCanvasElement
      return origCreateElement(tag)
    })

    const file = new File(['fake'], 'small.jpg', { type: 'image/jpeg' })
    const result = await compressPhoto(file)

    expect(result).toBe('data:image/jpeg;base64,small')
    expect(mockCanvas.width).toBe(400)
    expect(mockCanvas.height).toBe(300)
  })

  it('rejects when image fails to load', async () => {
    vi.stubGlobal('Image', class {
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_: string) {
        setTimeout(() => this.onerror?.(), 0)
      }
    })

    const file = new File(['bad'], 'bad.jpg', { type: 'image/jpeg' })
    await expect(compressPhoto(file)).rejects.toThrow('Failed to load image')
  })
})
