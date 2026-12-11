import { useRef, useState } from 'react'

// PLACEHOLDER: nothing is uploaded anywhere yet. The chosen file is checked in the
// browser and held in this component's state, so it is dropped when the page changes.
// When the backend has an upload endpoint, send `file` from here (for example with FormData).
const ALLOWED_EXTENSIONS = ['.pdf', '.docx']
const MAX_FILE_SIZE_MB = 5
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
const ACCEPT = [
  ...ALLOWED_EXTENSIONS,
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
].join(',')

function getExtension(name) {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot).toLowerCase()
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Returns an error message, or null when the file can be used.
function validateFile(file) {
  if (!ALLOWED_EXTENSIONS.includes(getExtension(file.name))) {
    return 'Only PDF and DOCX files are supported.'
  }
  if (file.size === 0) return 'This file is empty. Choose a different file.'
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `This file is ${formatFileSize(file.size)}. The limit is ${MAX_FILE_SIZE_MB} MB.`
  }
  return null
}

export default function ResumeUpload() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)

  function clearInput() {
    // Lets the same file be chosen again after it was removed or rejected.
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleFiles(files) {
    if (!files || files.length === 0) return
    if (files.length > 1) {
      setError('Add one file at a time.')
      clearInput()
      return
    }
    const problem = validateFile(files[0])
    if (problem) {
      setError(problem)
      clearInput()
      return
    }
    setError(null)
    setFile(files[0])
  }

  function removeFile() {
    setFile(null)
    setError(null)
    clearInput()
  }

  function handleDragLeave(event) {
    // Ignore the event fired when the pointer moves onto a child element.
    if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    handleFiles(event.dataTransfer.files)
  }

  return (
    <section aria-labelledby="resume-heading" className="mt-8">
      <h2 id="resume-heading" className="text-lg font-semibold">
        Resume or background
      </h2>
      <p className="mt-1 text-gray-600">
        Add your resume or a document about your background. It will be used to help build your
        profile for matching.
      </p>

      <label
        data-dropzone
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mt-4 flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed p-8 text-center focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 ${
          dragging ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          aria-label="Choose a resume or background file"
          aria-describedby="resume-hint"
          className="sr-only"
          onChange={(event) => handleFiles(event.target.files)}
        />
        <span className="font-medium">
          Drag a file here, or <span className="text-blue-600 underline">choose a file</span>
        </span>
        <span id="resume-hint" className="mt-1 text-sm text-gray-500">
          PDF or DOCX, up to {MAX_FILE_SIZE_MB} MB
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div aria-live="polite">
        {file && (
          <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{file.name}</p>
              <p className="text-sm text-gray-500">
                {getExtension(file.name).slice(1).toUpperCase()}, {formatFileSize(file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="shrink-0 text-sm font-medium text-blue-600 hover:underline"
            >
              Remove
              <span className="sr-only"> {file.name}</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
        This is a placeholder. Uploading is not connected yet, so a file you choose stays in your
        browser and is not sent anywhere. It is cleared when you leave this page.
      </p>
    </section>
  )
}
