import { useState, useCallback, useMemo, useRef } from 'react'
import './VirtualizedJSONViewer.css'

const VirtualizedJSONViewer = ({ data, searchTerm = '', maxDisplayItems = 100, focusPath = 'root' }) => {
  const [expandedNodes, setExpandedNodes] = useState(new Set(['root']))
  const [copiedPath, setCopiedPath] = useState(null)
  const [virtualizationEnabled, setVirtualizationEnabled] = useState(false)
  const containerRef = useRef(null)

  const getDataAtPath = useCallback((data, path) => {
    if (!data || path === 'root') return data
    
    try {
      const parts = path === 'root' ? [] : path.replace('root.', '').split('.')
      let current = data
      
      for (const part of parts) {
        if (part.includes('[') && part.includes(']')) {
          const [arrayKey, indexStr] = part.split('[')
          const index = parseInt(indexStr.replace(']', ''))
          
          if (arrayKey) {
            current = current[arrayKey]
          }
          
          if (!Array.isArray(current) || index >= current.length) {
            return null
          }
          current = current[index]
        } else {
          if (typeof current !== 'object' || current === null || !(part in current)) {
            return null
          }
          current = current[part]
        }
      }
      return current
    } catch {
      return null
    }
  }, [])

  const focusedData = useMemo(() => {
    return getDataAtPath(data, focusPath)
  }, [data, focusPath, getDataAtPath])

  const flattenedItems = useMemo(() => {
    const items = []
    let totalItems = 0
    
    const traverse = (obj, path = 'root', depth = 0, key = null) => {
      totalItems++
      
      if (totalItems > 1000) {
        setVirtualizationEnabled(true)
      }
      
      const isExpanded = expandedNodes.has(path)
      const item = {
        path,
        depth,
        key,
        value: obj,
        isExpanded,
        type: Array.isArray(obj) ? 'array' : typeof obj
      }
      
      items.push(item)
      
      if (isExpanded && typeof obj === 'object' && obj !== null) {
        const entries = Array.isArray(obj) 
          ? obj.map((item, index) => [index, item])
          : Object.entries(obj)
        
        entries.forEach(([objKey, objValue]) => {
          const childPath = Array.isArray(obj) ? `${path}[${objKey}]` : `${path}.${objKey}`
          traverse(objValue, childPath, depth + 1, objKey)
        })
      }
    }
    
    traverse(focusedData)
    return { items, totalItems }
  }, [focusedData, expandedNodes])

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

  const renderItem = useCallback(({ path, depth, key, value, isExpanded }) => {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value)
    const hasSearchMatch = searchTerm && stringValue.toLowerCase().includes(searchTerm.toLowerCase())
    const indentStyle = { paddingLeft: `${depth * 20 + 16}px` }
    
    if (value === null) {
      return (
        <div key={path} className="json-item" style={indentStyle}>
          {key !== null && <span className="json-key">"{highlightText(String(key), searchTerm)}":</span>}
          <span className="json-null">null</span>
        </div>
      )
    }
    
    if (typeof value === 'boolean') {
      return (
        <div key={path} className="json-item" style={indentStyle}>
          {key !== null && <span className="json-key">"{highlightText(String(key), searchTerm)}":</span>}
          <span className="json-boolean">{value ? 'true' : 'false'}</span>
        </div>
      )
    }
    
    if (typeof value === 'number') {
      return (
        <div key={path} className="json-item" style={indentStyle}>
          {key !== null && <span className="json-key">"{highlightText(String(key), searchTerm)}":</span>}
          <span className="json-number">{highlightText(value.toString(), searchTerm)}</span>
        </div>
      )
    }
    
    if (typeof value === 'string') {
      return (
        <div key={path} className="json-item" style={indentStyle}>
          {key !== null && <span className="json-key">"{highlightText(String(key), searchTerm)}":</span>}
          <span className="json-string">"{highlightText(value, searchTerm)}"</span>
        </div>
      )
    }
    
    if (Array.isArray(value) || (typeof value === 'object' && value !== null)) {
      const isArray = Array.isArray(value)
      const count = isArray ? value.length : Object.keys(value).length
      const openBracket = isArray ? '[' : '{'
      const closeBracket = isArray ? ']' : '}'
      
      return (
        <div key={path} className={`json-item json-expandable ${hasSearchMatch ? 'search-match' : ''}`} style={indentStyle}>
          <div className="json-header" onClick={() => toggleNode(path)}>
            <span className={`toggle ${isExpanded ? 'expanded' : ''}`}>
              {isExpanded ? '▼' : '▶'}
            </span>
            {key !== null && <span className="json-key">"{highlightText(String(key), searchTerm)}":</span>}
            <span className="json-bracket">{openBracket}</span>
            {!isExpanded && <span className="json-summary">{count} {isArray ? 'items' : 'keys'}</span>}
            {!isExpanded && <span className="json-bracket">{closeBracket}</span>}
            <button 
              className="copy-btn" 
              onClick={(e) => {
                e.stopPropagation()
                copyToClipboard(JSON.stringify(value, null, 2), path)
              }}
              title={`Copy ${isArray ? 'array' : 'object'}`}
            >
              {copiedPath === path ? '✓' : '📋'}
            </button>
          </div>
        </div>
      )
    }
    
    return (
      <div key={path} className="json-item" style={indentStyle}>
        {key !== null && <span className="json-key">"{highlightText(String(key), searchTerm)}":</span>}
        <span className="json-unknown">{String(value)}</span>
      </div>
    )
  }, [searchTerm, toggleNode, copyToClipboard, copiedPath, highlightText])

  const visibleItems = virtualizationEnabled 
    ? flattenedItems.items.slice(0, maxDisplayItems)
    : flattenedItems.items

  const searchMatches = useMemo(() => {
    if (!searchTerm) return 0
    
    return flattenedItems.items.filter(item => {
      const stringValue = typeof item.value === 'string' ? item.value : JSON.stringify(item.value)
      return stringValue.toLowerCase().includes(searchTerm.toLowerCase()) ||
             (item.key && String(item.key).toLowerCase().includes(searchTerm.toLowerCase()))
    }).length
  }, [flattenedItems.items, searchTerm])

  if (!data) {
    return (
      <div className="virtualized-json-viewer-empty">
        <div className="empty-state">
          <h3>No JSON data to display</h3>
          <p>Upload a JSON file to get started</p>
        </div>
      </div>
    )
  }

  if (focusedData === null) {
    return (
      <div className="virtualized-json-viewer-empty">
        <div className="empty-state">
          <h3>Path not found</h3>
          <p>The path "{focusPath}" does not exist in the current JSON data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="virtualized-json-viewer" ref={containerRef}>
      <div className="json-viewer-header">
        <div className="controls">
          {focusPath !== 'root' && (
            <div className="path-indicator">
              <span className="path-label">Viewing:</span>
              <span className="path-value">{focusPath}</span>
            </div>
          )}
          <button 
            onClick={() => {
              const allPaths = new Set()
              const traverse = (obj, path = 'root') => {
                allPaths.add(path)
                if (typeof obj === 'object' && obj !== null) {
                  Object.keys(obj).forEach(key => {
                    traverse(obj[key], `${path}.${key}`)
                  })
                }
              }
              traverse(focusedData)
              setExpandedNodes(allPaths)
            }}
            className="control-btn"
          >
            Expand All
          </button>
          <button 
            onClick={() => setExpandedNodes(new Set(['root']))}
            className="control-btn"
          >
            Collapse All
          </button>
          {virtualizationEnabled && (
            <span className="virtualization-info">
              Large dataset detected - showing first {maxDisplayItems} of {flattenedItems.totalItems} items
            </span>
          )}
          {searchTerm && (
            <span className="search-info">
              {searchMatches} match{searchMatches !== 1 ? 'es' : ''} found
            </span>
          )}
        </div>
      </div>
      <div className="json-content">
        {visibleItems.map(renderItem)}
        {virtualizationEnabled && flattenedItems.items.length > maxDisplayItems && (
          <div className="virtualization-notice">
            <p>
              Showing {maxDisplayItems} of {flattenedItems.totalItems} items. 
              Expand specific nodes to see more content.
            </p>
            <button 
              className="load-more-btn"
              onClick={() => setVirtualizationEnabled(false)}
            >
              Show All Items (may be slow)
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default VirtualizedJSONViewer