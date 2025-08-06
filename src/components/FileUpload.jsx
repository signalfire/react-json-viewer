import { useCallback, useState } from 'react'
import './FileUpload.css'

const FileUpload = ({ onFileLoad, onError }) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const parseFile = useCallback(async (file) => {
    setIsLoading(true)
    
    try {
      const text = await file.text()
      
      // Handle large files
      if (text.length > 10 * 1024 * 1024) { // 10MB
        if (!confirm('This file is quite large. It may take a while to process. Continue?')) {
          setIsLoading(false)
          return
        }
      }
      
      const jsonData = JSON.parse(text)
      onFileLoad(jsonData, {
        name: file.name,
        size: file.size,
        lastModified: file.lastModified,
        textLength: text.length
      })
    } catch (error) {
      onError(`Failed to parse JSON: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }, [onFileLoad, onError])

  const handleFileSelect = useCallback((event) => {
    const file = event.target.files[0]
    if (file) {
      parseFile(file)
    }
  }, [parseFile])

  const handleDrop = useCallback((event) => {
    event.preventDefault()
    setIsDragOver(false)
    
    const file = event.dataTransfer.files[0]
    if (file) {
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        parseFile(file)
      } else {
        onError('Please upload a valid JSON file')
      }
    }
  }, [parseFile, onError])

  const handleDragOver = useCallback((event) => {
    event.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((event) => {
    event.preventDefault()
    setIsDragOver(false)
  }, [])

  const loadSampleData = useCallback(() => {
    const sampleData = {
      "users": [
        {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com",
          "profile": {
            "age": 30,
            "location": "New York",
            "preferences": {
              "theme": "dark",
              "notifications": true,
              "language": "en"
            }
          },
          "posts": [
            {
              "id": 101,
              "title": "Getting started with JSON",
              "content": "JSON is a lightweight data format...",
              "tags": ["json", "tutorial", "beginner"],
              "publishedAt": "2024-01-15T10:30:00Z"
            }
          ]
        },
        {
          "id": 2,
          "name": "Jane Smith",
          "email": "jane@example.com",
          "profile": {
            "age": 28,
            "location": "San Francisco",
            "preferences": {
              "theme": "light",
              "notifications": false,
              "language": "en"
            }
          },
          "posts": []
        }
      ],
      "metadata": {
        "version": "1.0",
        "createdAt": "2024-01-01T00:00:00Z",
        "totalUsers": 2,
        "isActive": true,
        "settings": null
      }
    }
    
    onFileLoad(sampleData, {
      name: 'sample-data.json',
      size: JSON.stringify(sampleData).length,
      lastModified: Date.now(),
      textLength: JSON.stringify(sampleData, null, 2).length
    })
  }, [onFileLoad])

  return (
    <div className="file-upload">
      <div 
        className={`upload-area ${isDragOver ? 'drag-over' : ''} ${isLoading ? 'loading' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <h3>Processing JSON file...</h3>
            <p>Please wait while we parse your file</p>
          </div>
        ) : (
          <>
            <div className="upload-icon">📄</div>
            <h3>Drop JSON file here or click to upload</h3>
            <p>Supports JSON files up to 50MB</p>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelect}
              className="file-input"
              id="json-file-input"
            />
            <label htmlFor="json-file-input" className="upload-btn">
              Choose File
            </label>
            <div className="divider">
              <span>or</span>
            </div>
            <button onClick={loadSampleData} className="sample-btn">
              Load Sample Data
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default FileUpload