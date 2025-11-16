import { useState, useRef } from 'react'
import './FileUploader.css'

function FileUploader({ onUploadSuccess, companyId, reportPeriod }) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const ALLOWED_TYPES = {
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png'
  }

  const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB

  const validateFile = (file) => {
    if (!Object.keys(ALLOWED_TYPES).includes(file.type)) {
      const ext = file.name.split('.').pop().toLowerCase()
      const allowedExts = Object.values(ALLOWED_TYPES).map(e => e.replace('.', ''))
      if (!allowedExts.includes(ext)) {
        throw new Error(`不支持的文件格式。仅支持: ${Object.values(ALLOWED_TYPES).join(', ')}`)
      }
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`文件大小超过限制。最大允许 ${MAX_FILE_SIZE / 1024 / 1024}MB`)
    }

    return true
  }

  const uploadFile = async (file) => {
    try {
      validateFile(file)

      setUploading(true)
      setError(null)
      setUploadProgress(0)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('companyId', companyId || 'unknown')
      formData.append('reportPeriod', reportPeriod || 'unknown')

      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = Math.round((e.loaded / e.total) * 100)
          setUploadProgress(percentComplete)
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText)
          
          setUploadedFiles(prev => [...prev, {
            name: file.name,
            size: file.size,
            type: file.type,
            uploadTime: new Date().toISOString(),
            result: response
          }])

          setUploadProgress(100)
          
          setTimeout(() => {
            setUploading(false)
            setUploadProgress(0)
            if (onUploadSuccess) {
              onUploadSuccess(response)
            }
          }, 1000)
        } else {
          throw new Error(xhr.responseText || '上传失败')
        }
      })

      xhr.addEventListener('error', () => {
        throw new Error('网络错误，上传失败')
      })

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
      xhr.open('POST', `${apiUrl}/upload/file`)
      xhr.send(formData)

    } catch (err) {
      setError(err.message)
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      uploadFile(files[0])
    }
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) {
      uploadFile(files[0])
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (type) => {
    if (type.includes('pdf')) return '📄'
    if (type.includes('word') || type.includes('document')) return '📝'
    if (type.includes('excel') || type.includes('spreadsheet')) return '📊'
    if (type.includes('image')) return '🖼️'
    return '📎'
  }

  return (
    <div className="file-uploader">
      <div 
        className={`upload-area ${isDragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleBrowseClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={Object.values(ALLOWED_TYPES).join(',')}
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        {uploading ? (
          <div className="upload-progress">
            <div className="progress-icon">📤</div>
            <div className="progress-text">上传中...</div>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="progress-percentage">{uploadProgress}%</div>
          </div>
        ) : (
          <>
            <div className="upload-icon">
              {isDragging ? '📥' : '☁️'}
            </div>
            <div className="upload-text">
              {isDragging ? '松开以上传文件' : '拖拽文件到此处或点击选择'}
            </div>
            <div className="upload-hint">
              支持格式: PDF, Word (.doc/.docx), Excel (.xls/.xlsx), 图片 (.jpg/.png)
            </div>
            <div className="upload-hint">
              最大文件大小: 50MB
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="upload-error">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {uploadedFiles.length > 0 && (
        <div className="uploaded-files">
          <h4>已上传文件</h4>
          {uploadedFiles.map((file, index) => (
            <div key={index} className="uploaded-file-item">
              <span className="file-icon">{getFileIcon(file.type)}</span>
              <div className="file-info">
                <div className="file-name">{file.name}</div>
                <div className="file-meta">
                  {formatFileSize(file.size)} · 
                  {new Date(file.uploadTime).toLocaleString('zh-CN')}
                </div>
                {file.result?.data?.metrics && (
                  <div className="file-metrics">
                    提取到 {Object.keys(file.result.data.metrics).length} 个财务指标
                  </div>
                )}
              </div>
              <span className="file-status">✅</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FileUploader
