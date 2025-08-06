import { useState, useCallback } from 'react'
import './PathNavigator.css'

const PathNavigator = ({ currentPath = 'root', onPathChange, data }) => {
  const [inputPath, setInputPath] = useState('')
  const [pathHistory, setPathHistory] = useState(['root'])
  const [historyIndex, setHistoryIndex] = useState(0)

  const pathParts = currentPath === 'root' ? ['root'] : currentPath.split('.')

  const pathExists = useCallback((path, obj) => {
    if (!obj || path === 'root') return true
    
    try {
      const parts = path === 'root' ? [] : path.replace('root.', '').split('.')
      let current = obj
      
      for (const part of parts) {
        if (part.includes('[') && part.includes(']')) {
          const [arrayKey, indexStr] = part.split('[')
          const index = parseInt(indexStr.replace(']', ''))
          
          if (arrayKey) {
            current = current[arrayKey]
          }
          
          if (!Array.isArray(current) || index >= current.length) {
            return false
          }
          current = current[index]
        } else {
          if (typeof current !== 'object' || current === null || !(part in current)) {
            return false
          }
          current = current[part]
        }
      }
      return true
    } catch {
      return false
    }
  }, [])

  const navigateToPath = useCallback((path) => {
    if (path === currentPath) return
    
    if (pathExists(path, data)) {
      setPathHistory(prev => {
        const newHistory = prev.slice(0, historyIndex + 1)
        newHistory.push(path)
        return newHistory
      })
      setHistoryIndex(prev => prev + 1)
      onPathChange?.(path)
      setInputPath('')
    }
  }, [currentPath, data, historyIndex, onPathChange, pathExists])

  const handlePathInput = useCallback((e) => {
    if (e.key === 'Enter') {
      const path = inputPath.trim() || 'root'
      navigateToPath(path)
    }
  }, [inputPath, navigateToPath])

  const goBack = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      const path = pathHistory[newIndex]
      onPathChange?.(path)
    }
  }, [historyIndex, pathHistory, onPathChange])

  const goForward = useCallback(() => {
    if (historyIndex < pathHistory.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      const path = pathHistory[newIndex]
      onPathChange?.(path)
    }
  }, [historyIndex, pathHistory, onPathChange])

  const copyPath = useCallback(() => {
    navigator.clipboard.writeText(currentPath)
  }, [currentPath])

  const getSuggestions = useCallback(() => {
    if (!data || currentPath === 'root') return []
    
    try {
      const parts = currentPath === 'root' ? [] : currentPath.replace('root.', '').split('.')
      let current = data
      
      for (const part of parts) {
        if (part.includes('[') && part.includes(']')) {
          const [arrayKey, indexStr] = part.split('[')
          const index = parseInt(indexStr.replace(']', ''))
          
          if (arrayKey) current = current[arrayKey]
          if (Array.isArray(current) && index < current.length) {
            current = current[index]
          }
        } else {
          current = current[part]
        }
      }
      
      if (typeof current === 'object' && current !== null) {
        const suggestions = []
        
        if (Array.isArray(current)) {
          current.forEach((_, index) => {
            suggestions.push(`${currentPath}[${index}]`)
          })
        } else {
          Object.keys(current).forEach(key => {
            suggestions.push(`${currentPath}.${key}`)
          })
        }
        
        return suggestions.slice(0, 10)
      }
    } catch {
      return []
    }
    
    return []
  }, [currentPath, data])

  const suggestions = getSuggestions()

  return (
    <div className="path-navigator">
      <div className="path-controls">
        <div className="nav-buttons">
          <button 
            onClick={goBack} 
            disabled={historyIndex === 0}
            className="nav-btn"
            title="Go back"
          >
            ←
          </button>
          <button 
            onClick={goForward} 
            disabled={historyIndex >= pathHistory.length - 1}
            className="nav-btn"
            title="Go forward"
          >
            →
          </button>
        </div>
        
        <div className="path-breadcrumb">
          {pathParts.map((part, index) => {
            const isLast = index === pathParts.length - 1
            const partPath = index === 0 ? 'root' : pathParts.slice(0, index + 1).join('.')
            
            return (
              <span key={index} className="breadcrumb-item">
                <button
                  onClick={() => navigateToPath(partPath)}
                  className={`breadcrumb-btn ${isLast ? 'active' : ''}`}
                >
                  {part === 'root' ? '🏠' : part}
                </button>
                {!isLast && <span className="separator">.</span>}
              </span>
            )
          })}
        </div>
        
        <div className="path-actions">
          <button onClick={copyPath} className="action-btn" title="Copy path">
            📋
          </button>
        </div>
      </div>

      <div className="path-input-section">
        <div className="path-input-wrapper">
          <input
            type="text"
            placeholder="Enter path (e.g., root.users[0].name)"
            value={inputPath}
            onChange={(e) => setInputPath(e.target.value)}
            onKeyDown={handlePathInput}
            className="path-input"
          />
          <button 
            onClick={() => navigateToPath(inputPath.trim() || 'root')}
            className="go-btn"
          >
            Go
          </button>
        </div>
        
        {suggestions.length > 0 && (
          <div className="suggestions">
            <div className="suggestions-label">Quick navigation:</div>
            <div className="suggestions-list">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => navigateToPath(suggestion)}
                  className="suggestion-btn"
                  title={suggestion}
                >
                  {suggestion.replace('root.', '').slice(0, 30)}
                  {suggestion.length > 30 ? '...' : ''}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PathNavigator