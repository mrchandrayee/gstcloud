"use client"
import { cn } from "@/lib/utils"
import { useRef, useState, DragEvent, ChangeEvent } from "react"
import { Upload, X, File, CheckCircle } from "lucide-react"

interface UploadedFile { name: string; size: number; type: string; file: File }

interface FileUploadProps {
  accept?: string
  multiple?: boolean
  maxSize?: number  // bytes
  onUpload?: (files: File[]) => void
  label?: string
  hint?: string
  className?: string
}

export function FileUpload({
  accept,
  multiple = false,
  maxSize = 10 * 1024 * 1024, // 10MB
  onUpload,
  label,
  hint,
  className,
}: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const process = (selected: FileList | null) => {
    if (!selected) return
    setError("")
    const arr = Array.from(selected)
    const oversized = arr.find((f) => f.size > maxSize)
    if (oversized) { setError(`File "${oversized.name}" exceeds ${maxSize / 1024 / 1024}MB limit`); return }
    const uploadedFiles = arr.map((f) => ({ name: f.name, size: f.size, type: f.type, file: f }))
    setFiles(multiple ? (p) => [...p, ...uploadedFiles] : uploadedFiles)
    onUpload?.(arr)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault(); setDragging(false)
    process(e.dataTransfer.files)
  }

  const remove = (i: number) => setFiles((p) => p.filter((_, idx) => idx !== i))

  const fmt = (bytes: number) =>
    bytes < 1024 ? `${bytes}B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(1)}KB` : `${(bytes / 1024 ** 2).toFixed(1)}MB`

  return (
    <div className={cn("w-full", className)}>
      {label && <p className="text-sm font-medium text-gray-700 mb-2">{label}</p>}

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200",
          dragging ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e: ChangeEvent<HTMLInputElement>) => process(e.target.files)}
        />
        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-700">
          Drop files here, or <span className="text-blue-600">browse</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {hint ?? `Max ${maxSize / 1024 / 1024}MB${accept ? ` · ${accept}` : ""}`}
        </p>
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {files.length > 0 && (
        <div className="mt-3 space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2.5 bg-white border border-gray-200 rounded-lg">
              <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 truncate font-medium">{f.name}</p>
                <p className="text-xs text-gray-500">{fmt(f.size)}</p>
              </div>
              <button onClick={() => remove(i)} className="text-gray-400 hover:text-gray-600 shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
