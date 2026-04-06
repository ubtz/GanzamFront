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
    <main className="page-shell upload-shell">
      <section className="shop-nav upload-nav">
        <div>
          <p className="eyebrow">Ganzam media studio</p>
          <strong className="shop-brand">Image upload workspace</strong>
        </div>
        <div className="shop-nav-actions">
          <span className="shop-chip">Signed in as {session?.user?.phone ?? 'Operator'}</span>
          <button type="button" className="secondary-pill-button" onClick={() => navigate('/home')}>
            Back to home
          </button>
        </div>
      </section>

      <section className="upload-hero">
        <article className="upload-intro-card">
          <p className="card-kicker">S3 upload</p>
          <h1>Turn local images into ready-to-use URLs.</h1>
          <p className="upload-lead">
            Drop in a product shot, menu banner, or category image, then send it to the Ganzam bucket and
            grab the generated URL for the next step in your workflow.
          </p>
          <div className="upload-stat-row">
            <div className="api-card">
              <p className="meta-label">Accepted</p>
              <strong>JPG, PNG, GIF, WEBP</strong>
            </div>
            <div className="api-card">
              <p className="meta-label">Target</p>
              <strong>{UPLOAD_API_URL}</strong>
            </div>
          </div>
        </article>

        <article className={`promo-card upload-status-card result-${uploadState.status}`}>
          <p className="card-kicker">Status</p>
          <h2>{uploadState.title}</h2>
          <p className="result-message">{uploadState.message}</p>
          {uploadState.key ? (
            <div className="upload-meta-block">
              <span className="meta-label">Object key</span>
              <code>{uploadState.key}</code>
            </div>
          ) : null}
          {uploadState.url ? (
            <div className="upload-meta-block">
              <span className="meta-label">Public URL</span>
              <a href={uploadState.url} target="_blank" rel="noreferrer">
                {uploadState.url}
              </a>
            </div>
          ) : null}
          {uploadState.mini?.url ? (
            <div className="upload-meta-block">
              <span className="meta-label">Mini</span>
              <a href={uploadState.mini.url} target="_blank" rel="noreferrer">
                {uploadState.mini.url}
              </a>
            </div>
          ) : null}
          {uploadState.medium?.url ? (
            <div className="upload-meta-block">
              <span className="meta-label">Medium</span>
              <a href={uploadState.medium.url} target="_blank" rel="noreferrer">
                {uploadState.medium.url}
              </a>
            </div>
          ) : null}
        </article>
      </section>

      <section className="upload-grid">
        <article className="home-panel upload-panel">
          <p className="card-kicker">Select image</p>
          <h2>Drop a file here or browse from your device</h2>

          <label
            className={isDragging ? 'upload-dropzone is-dragging' : 'upload-dropzone'}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input type="file" accept="image/*" onChange={handleInputChange} />
            <span className="upload-dropzone-title">Drag and drop your image</span>
            <span className="upload-dropzone-copy">or click to browse local files</span>
          </label>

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

          <div className="upload-action-row">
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
        </article>

        <article className="home-panel upload-preview-panel">
          <p className="card-kicker">Preview</p>
          <h2>See the image before sending it</h2>

          {previewUrl ? (
            <div className="upload-preview-frame">
              <img src={previewUrl} alt={selectedFile?.name ?? 'Selected upload preview'} />
            </div>
          ) : (
            <div className="upload-preview-placeholder">
              <strong>No image selected yet</strong>
              <p>Your preview will appear here after you choose a file.</p>
            </div>
          )}
        </article>
      </section>
    </main>
  )
}

export default ImageUploadPage
