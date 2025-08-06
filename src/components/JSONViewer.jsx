import { useState, useCallback, useMemo, useRef } from 'react'
import './JSONViewer.css'

const JSONViewer = ({ data, searchTerm = '', onPathSelect }) => {
  const [expandedNodes, setExpandedNodes] = useState(new Set(['root']))
  const [copiedPath, setCopiedPath] = useState(null)
  const containerRef = useRef(null)

  const toggleNode = useCallback((path) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev)
      if (newSet.has(path)) {
        newSet.delete(path)
      } else {
        newSet.add(path)
      }
      return newSet
    })
  }, [])

  const expandAll = useCallback(() => {
    const allPaths = new Set()
    const traverse = (obj, path = 'root') => {
      allPaths.add(path)
      if (typeof obj === 'object' && obj !== null) {
        Object.keys(obj).forEach(key => {
          traverse(obj[key], `${path}.${key}`)
        })
      }
    }
    traverse(data)
    setExpandedNodes(allPaths)
  }, [data])

  const collapseAll = useCallback(() => {
    setExpandedNodes(new Set(['root']))
  }, [])

  const copyToClipboard = useCallback((text, path) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedPath(path)
      setTimeout(() => setCopiedPath(null), 2000)
    })
  }, [])

  const highlightText = useCallback((text, searchTerm) => {
    if (!searchTerm) return text
    
    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? 
        <span key={index} className="highlight">{part}</span> : 
        part
    )
  }, [])

  const renderValue = useCallback((value, path) => {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value)
    const isExpanded = expandedNodes.has(path)
    const hasSearchMatch = searchTerm && stringValue.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (value === null) {
      return <span className="json-null">null</span>
    }
    
    if (typeof value === 'boolean') {
      return <span className="json-boolean">{value ? 'true' : 'false'}</span>
    }
    
    if (typeof value === 'number') {
      return <span className="json-number">{highlightText(value.toString(), searchTerm)}</span>
    }
    
    if (typeof value === 'string') {
      return (
        <span className="json-string">
          "{highlightText(value, searchTerm)}"
        </span>
      )
    }
    
    if (Array.isArray(value)) {
      const arrayLength = value.length
      return (
        <div className={`json-array ${hasSearchMatch ? 'search-match' : ''}`}>
          <div className="json-array-header" onClick={() => toggleNode(path)}>
            <span className={`toggle ${isExpanded ? 'expanded' : ''}`}>
              {isExpanded ? '▼' : '▶'}
            </span>
            <span className="json-bracket">[</span>
            {!isExpanded && <span className="json-summary">{arrayLength} items</span>}
            <button 
              className="copy-btn" 
              onClick={(e) => {
                e.stopPropagation()
                copyToClipboard(JSON.stringify(value, null, 2), path)
              }}
              title="Copy array"
            >
              {copiedPath === path ? '✓' : '📋'}
            </button>
          </div>
          {isExpanded && (
            <div className="json-array-content">
              {value.map((item, index) => (
                <div key={index} className="json-array-item">
                  <span className="json-index">{index}:</span>
                  {renderValue(item, `${path}[${index}]`)}
                </div>
              ))}
            </div>
          )}
          {isExpanded && <span className="json-bracket">]</span>}
          {!isExpanded && <span className="json-bracket">]</span>}
        </div>
      )
    }
    
    if (typeof value === 'object') {
      const keys = Object.keys(value)
      const keyCount = keys.length
      
      return (
        <div className={`json-object ${hasSearchMatch ? 'search-match' : ''}`}>
          <div className="json-object-header" onClick={() => toggleNode(path)}>
            <span className={`toggle ${isExpanded ? 'expanded' : ''}`}>
              {isExpanded ? '▼' : '▶'}
            </span>
            <span className="json-bracket">{'{'}</span>
            {!isExpanded && <span className="json-summary">{keyCount} keys</span>}
            <button 
              className="copy-btn" 
              onClick={(e) => {
                e.stopPropagation()
                copyToClipboard(JSON.stringify(value, null, 2), path)
              }}
              title="Copy object"
            >
              {copiedPath === path ? '✓' : '📋'}
            </button>
          </div>
          {isExpanded && (
            <div className="json-object-content">
              {keys.map((objKey, index) => (
                <div key={objKey} className="json-property">
                  <span 
                    className="json-key" 
                    onClick={() => onPathSelect && onPathSelect(`${path}.${objKey}`)}
                  >
                    "{highlightText(objKey, searchTerm)}":
                  </span>
                  {renderValue(value[objKey], `${path}.${objKey}`, objKey)}
                  {index < keys.length - 1 && <span className="json-comma">,</span>}
                </div>
              ))}
            </div>
          )}
          {isExpanded && <span className="json-bracket">{'}'}</span>}
          {!isExpanded && <span className="json-bracket">{'}'}</span>}
        </div>
      )
    }
    
    return <span className="json-unknown">{String(value)}</span>
  }, [expandedNodes, searchTerm, toggleNode, copyToClipboard, copiedPath, highlightText, onPathSelect])

  const searchMatches = useMemo(() => {
    if (!searchTerm) return 0
    
    let count = 0
    const traverse = (obj) => {
      if (typeof obj === 'string' && obj.toLowerCase().includes(searchTerm.toLowerCase())) {
        count++
      } else if (typeof obj === 'object' && obj !== null) {
        Object.entries(obj).forEach(([key, value]) => {
          if (key.toLowerCase().includes(searchTerm.toLowerCase())) count++
          traverse(value)
        })
      }
    }
    traverse(data)
    return count
  }, [data, searchTerm])

  if (!data) {
    return (
      <div className="json-viewer-empty">
        <div className="empty-state">
          <h3>No JSON data to display</h3>
          <p>Upload a JSON file to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className="json-viewer" ref={containerRef}>
      <div className="json-viewer-header">
        <div className="controls">
          <button onClick={expandAll} className="control-btn">Expand All</button>
          <button onClick={collapseAll} className="control-btn">Collapse All</button>
          {searchTerm && (
            <span className="search-info">
              {searchMatches} match{searchMatches !== 1 ? 'es' : ''} found
            </span>
          )}
        </div>
      </div>
      <div className="json-content">
        {renderValue(data, 'root')}
      </div>
    </div>
  )
}

export default JSONViewer