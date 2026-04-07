import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const UPLOAD_API_URL = import.meta.env.VITE_UPLOAD_API_URL ?? '/api/v1/upload'

const initialUploadState = {
  status: 'idle',
  title: 'Upload a product image',
  message: 'Choose a JPG, PNG, GIF, or WEBP image to send to Ganzam storage.',
  url: '',
  key: '',
  mini: null,
  medium: null,
}

function tryParseJson(rawText) {
  if (!rawText) {
    return null
  }

  try {
    return JSON.parse(rawText)
  } catch {
    return null
  }
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }

  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unitIndex = 0

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

function ImageUploadPage({ session }) {
  const navigate = useNavigate()
  const [selectedFile, setSelectedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadState, setUploadState] = useState(initialUploadState)

  const previewUrl = useMemo(() => {
    if (!selectedFile) {
      return ''
    }

    return URL.createObjectURL(selectedFile)
  }, [selectedFile])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileSelection = (file) => {
    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      setUploadState({
        status: 'error',
        title: 'Unsupported file',
        message: 'Please choose an image file before uploading.',
        url: '',
        key: '',
        mini: null,
        medium: null,
      })
      return
    }

    setSelectedFile(file)
    setUploadState({
      status: 'idle',
      title: 'Ready to upload',
      message: 'Your image preview is ready. Send it to S3 when you are ready.',
      url: '',
      key: '',
      mini: null,
      medium: null,
    })
  }

  const handleInputChange = (event) => {
    handleFileSelection(event.target.files?.[0] ?? null)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    handleFileSelection(event.dataTransfer.files?.[0] ?? null)
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadState({
        status: 'error',
        title: 'No file selected',
        message: 'Choose an image first so we can upload it.',
        url: '',
        key: '',
        mini: null,
        medium: null,
      })
      return
    }

    const formData = new FormData()
    formData.append('image', selectedFile)

    setIsUploading(true)
    setUploadState({
      status: 'loading',
      title: 'Uploading image',
      message: 'Sending your image to AWS S3 and creating its public URL.',
      url: '',
      key: '',
      mini: null,
      medium: null,
    })

    try {
      const response = await fetch(UPLOAD_API_URL, {
        method: 'POST',
        headers: session?.token
          ? {
              Authorization: `Bearer ${session.token}`,
            }
          : undefined,
        body: formData,
      })

      const rawText = await response.text()
      const data = tryParseJson(rawText)

      if (!response.ok) {
        throw new Error(
          data?.error
            ?? (rawText.startsWith('<!DOCTYPE')
              ? 'Upload endpoint returned HTML. Check that the backend route /api/v1/upload is running.'
              : `Upload failed with status ${response.status}`),
        )
      }

      if (!data) {
        throw new Error('Upload endpoint did not return valid JSON.')
      }

      setUploadState({
        status: 'success',
        title: 'Image uploaded',
        message: 'Your file is stored and ready to use in products, banners, or categories.',
        url: data?.url ?? '',
        key: data?.key ?? '',
        mini: data?.mini ?? null,
        medium: data?.medium ?? null,
      })
    } catch (error) {
      setUploadState({
        status: 'error',
        title: 'Upload failed',
        message: error.message,
        url: '',
        key: '',
        mini: null,
        medium: null,
      })
    } finally {
      setIsUploading(false)
    }
  }

  const copyUrl = async () => {
    if (!uploadState.url || typeof navigator === 'undefined' || !navigator.clipboard) {
      return
    }

    await navigator.clipboard.writeText(uploadState.url)
    setUploadState((current) => ({
      ...current,
      message: 'Image URL copied to clipboard.',
    }))
  }

  return (
    <main className="page-shell upload-shell candy-upload-shell">
      <section className="candy-topbar">
        <span>Media studio</span>
        <button type="button" onClick={() => navigate('/home')}>
          Back home
        </button>
      </section>

      <section className="candy-upload-grid">
        <label
          className={isDragging ? 'candy-upload-drop is-dragging' : 'candy-upload-drop'}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input type="file" accept="image/*" onChange={handleInputChange} />
          <span>Upload</span>
          <small>{selectedFile ? selectedFile.name : 'Drop image or click here'}</small>
        </label>

        <article className="candy-upload-side">
          <div className={`candy-upload-status result-${uploadState.status}`}>
            <p className="card-kicker">Status</p>
            <h2>{uploadState.title}</h2>
            <p className="result-message">{uploadState.message}</p>
          </div>

          {selectedFile ? (
            <div className="upload-file-summary">
              <div>
                <span className="meta-label">Selected file</span>
                <strong>{selectedFile.name}</strong>
              </div>
              <div>
                <span className="meta-label">Size</span>
                <strong>{formatFileSize(selectedFile.size)}</strong>
              </div>
              <div>
                <span className="meta-label">Type</span>
                <strong>{selectedFile.type || 'Unknown'}</strong>
              </div>
            </div>
          ) : null}

          <div className="candy-upload-actions">
            <button type="button" onClick={handleUpload} disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Upload to S3'}
            </button>
            <button
              type="button"
              className="secondary-pill-button"
              onClick={copyUrl}
              disabled={!uploadState.url}
            >
              Copy URL
            </button>
          </div>

          {uploadState.url ? (
            <div className="upload-meta-block candy-upload-url">
              <span className="meta-label">Public URL</span>
              <a href={uploadState.url} target="_blank" rel="noreferrer">
                {uploadState.url}
              </a>
            </div>
          ) : null}
        </article>
      </section>

      <section className="candy-preview-section">
        <article className="candy-preview-card">
          <span>Preview</span>
          {previewUrl ? (
            <img src={previewUrl} alt={selectedFile?.name ?? 'Selected upload preview'} />
          ) : null}
        </article>
      </section>
    </main>
  )
}

export default ImageUploadPage
