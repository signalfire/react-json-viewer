import { useState, useCallback } from 'react'
import FileUpload from './components/FileUpload'
import SearchBar from './components/SearchBar'
import PathNavigator from './components/PathNavigator'
import VirtualizedJSONViewer from './components/VirtualizedJSONViewer'
import ExportPanel from './components/ExportPanel'
import './App.css'

function App() {
  const [jsonData, setJsonData] = useState(null)
  const [fileInfo, setFileInfo] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [, setSearchOptions] = useState({ caseSensitive: false, isRegex: false })
  const [currentPath, setCurrentPath] = useState('root')
  const [error, setError] = useState(null)
  const [searchMatches, setSearchMatches] = useState(0)

  const handleFileLoad = useCallback((data, info) => {
    setJsonData(data)
    setFileInfo(info)
    setError(null)
    setCurrentPath('root')
    setSearchTerm('')
    setSearchMatches(0)
  }, [])

  const handleFileError = useCallback((errorMessage) => {
    setError(errorMessage)
    setJsonData(null)
    setFileInfo(null)
  }, [])

  const handleSearch = useCallback((term, options) => {
    setSearchTerm(term)
    setSearchOptions(options)
    
    // Calculate search matches
    if (!term || !jsonData) {
      setSearchMatches(0)
      return
    }
    
    let count = 0
    const traverse = (obj) => {
      if (typeof obj === 'string' && obj.toLowerCase().includes(term.toLowerCase())) {
        count++
      } else if (typeof obj === 'object' && obj !== null) {
        Object.entries(obj).forEach(([key, value]) => {
          if (key.toLowerCase().includes(term.toLowerCase())) count++
          traverse(value)
        })
      }
    }
    traverse(jsonData)
    setSearchMatches(count)
  }, [jsonData])

  const handlePathChange = useCallback((path) => {
    setCurrentPath(path)
  }, [])


  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🔍 JSON Viewer</h1>
          <p>Upload and explore JSON files with advanced search and navigation</p>
        </div>
        {jsonData && (
          <div className="header-actions">
            <ExportPanel 
              data={jsonData} 
              fileName={fileInfo?.name?.replace('.json', '') || 'data'} 
            />
          </div>
        )}
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠️</span>
            <span className="error-message">{error}</span>
            <button 
              onClick={() => setError(null)} 
              className="error-close"
              aria-label="Close error"
            >
              ✕
            </button>
          </div>
        )}

        {!jsonData ? (
          <div className="upload-section">
            <FileUpload onFileLoad={handleFileLoad} onError={handleFileError} />
          </div>
        ) : (
          <div className="viewer-section">
            <div className="viewer-controls">
              <SearchBar 
                onSearch={handleSearch}
                totalMatches={searchMatches}
                onNavigateMatch={() => {}}
              />
              
              <PathNavigator 
                currentPath={currentPath}
                onPathChange={handlePathChange}
                data={jsonData}
              />
            </div>

            <div className="json-viewer-container">
              {fileInfo && (
                <div className="file-info">
                  <div className="file-stats">
                    <span className="file-name">{fileInfo.name}</span>
                    <span className="file-size">{(fileInfo.size / 1024).toFixed(1)} KB</span>
                    <span className="file-modified">
                      Modified: {new Date(fileInfo.lastModified).toLocaleDateString()}
                    </span>
                  </div>
                  <button 
                    onClick={() => {
                      setJsonData(null)
                      setFileInfo(null)
                      setError(null)
                    }}
                    className="close-file-btn"
                    title="Close file and upload new one"
                  >
                    🔄 Load New File
                  </button>
                </div>
              )}
              
              <VirtualizedJSONViewer 
                data={jsonData}
                searchTerm={searchTerm}
                maxDisplayItems={100}
                focusPath={currentPath}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
