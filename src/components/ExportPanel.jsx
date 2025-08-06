import { useState, useCallback } from 'react'
import './ExportPanel.css'

const ExportPanel = ({ data, fileName = 'data' }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState('json')
  const [indent, setIndent] = useState(2)
  const [includeMetadata, setIncludeMetadata] = useState(false)

  const convertToCSV = useCallback((data) => {
    if (!data) return ''
    
    const flattenObject = (obj, prefix = '') => {
      const flattened = {}
      for (const [key, value] of Object.entries(obj)) {
        const newKey = prefix ? `${prefix}.${key}` : key
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          Object.assign(flattened, flattenObject(value, newKey))
        } else {
          flattened[newKey] = Array.isArray(value) ? JSON.stringify(value) : value
        }
      }
      return flattened
    }

    if (Array.isArray(data)) {
      if (data.length === 0) return ''
      
      const flattened = data.map(item => 
        typeof item === 'object' && item !== null ? flattenObject(item) : { value: item }
      )
      
      const headers = [...new Set(flattened.flatMap(Object.keys))]
      const csvHeaders = headers.map(header => `"${header}"`).join(',')
      
      const csvRows = flattened.map(row =>
        headers.map(header => {
          const value = row[header] ?? ''
          return `"${String(value).replace(/"/g, '""')}"`
        }).join(',')
      )
      
      return [csvHeaders, ...csvRows].join('\n')
    } else if (typeof data === 'object' && data !== null) {
      const flattened = flattenObject(data)
      const headers = Object.keys(flattened)
      const csvHeaders = headers.map(header => `"${header}"`).join(',')
      const csvRow = headers.map(header => `"${String(flattened[header]).replace(/"/g, '""')}"`).join(',')
      
      return [csvHeaders, csvRow].join('\n')
    }
    
    return String(data)
  }, [])

  const convertToXML = useCallback((data, rootName = 'root') => {
    const escape = (str) => String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

    const toXML = (obj, name) => {
      if (obj === null) return `<${name} xsi:nil="true" />`
      if (typeof obj === 'boolean') return `<${name}>${obj}</${name}>`
      if (typeof obj === 'number') return `<${name}>${obj}</${name}>`
      if (typeof obj === 'string') return `<${name}>${escape(obj)}</${name}>`
      
      if (Array.isArray(obj)) {
        return obj.map((item, index) => toXML(item, `${name}_${index}`)).join('\n')
      }
      
      if (typeof obj === 'object') {
        const content = Object.entries(obj)
          .map(([key, value]) => toXML(value, key))
          .join('\n')
        return `<${name}>\n${content}\n</${name}>`
      }
      
      return `<${name}>${escape(String(obj))}</${name}>`
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n${toXML(data, rootName)}`
  }, [])

  const convertToYAML = useCallback((data) => {
    const toYAML = (obj, indent = 0) => {
      const spaces = '  '.repeat(indent)
      
      if (obj === null) return 'null'
      if (typeof obj === 'boolean') return obj.toString()
      if (typeof obj === 'number') return obj.toString()
      if (typeof obj === 'string') {
        if (obj.includes('\n') || obj.includes('"') || obj.includes("'")) {
          return `|\n${spaces}  ${obj.split('\n').join(`\n${spaces}  `)}`
        }
        return obj.includes(' ') ? `"${obj}"` : obj
      }
      
      if (Array.isArray(obj)) {
        if (obj.length === 0) return '[]'
        return obj.map(item => `${spaces}- ${toYAML(item, indent + 1).replace(/^\s+/, '')}`).join('\n')
      }
      
      if (typeof obj === 'object') {
        const entries = Object.entries(obj)
        if (entries.length === 0) return '{}'
        return entries.map(([key, value]) => {
          const yamlValue = toYAML(value, indent + 1)
          if (typeof value === 'object' && value !== null && !Array.isArray(value) && Object.keys(value).length > 0) {
            return `${spaces}${key}:\n${yamlValue}`
          }
          if (Array.isArray(value) && value.length > 0) {
            return `${spaces}${key}:\n${yamlValue}`
          }
          return `${spaces}${key}: ${yamlValue}`
        }).join('\n')
      }
      
      return String(obj)
    }

    return toYAML(data)
  }, [])

  const formatData = useCallback((data, format, options = {}) => {
    switch (format) {
      case 'json':
        return JSON.stringify(data, null, options.indent || 2)
      
      case 'json-compact':
        return JSON.stringify(data)
      
      case 'csv':
        return convertToCSV(data)
      
      case 'xml':
        return convertToXML(data)
      
      case 'yaml':
        return convertToYAML(data)
      
      default:
        return JSON.stringify(data, null, 2)
    }
  }, [convertToCSV, convertToXML, convertToYAML])

  const downloadFile = useCallback((content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  const handleExport = useCallback(() => {
    if (!data) return

    let exportData = data
    
    if (includeMetadata) {
      exportData = {
        metadata: {
          exportedAt: new Date().toISOString(),
          format: exportFormat,
          originalFileName: fileName
        },
        data: data
      }
    }

    const content = formatData(exportData, exportFormat, { indent })
    const extensions = {
      'json': 'json',
      'json-compact': 'json',
      'csv': 'csv',
      'xml': 'xml',
      'yaml': 'yaml'
    }
    
    const mimeTypes = {
      'json': 'application/json',
      'json-compact': 'application/json',
      'csv': 'text/csv',
      'xml': 'application/xml',
      'yaml': 'text/yaml'
    }

    const extension = extensions[exportFormat] || 'txt'
    const mimeType = mimeTypes[exportFormat] || 'text/plain'
    const filename = `${fileName}_export.${extension}`
    
    downloadFile(content, filename, mimeType)
    setIsOpen(false)
  }, [data, exportFormat, indent, includeMetadata, fileName, formatData, downloadFile])

  const copyToClipboard = useCallback(() => {
    if (!data) return
    
    let exportData = data
    
    if (includeMetadata) {
      exportData = {
        metadata: {
          exportedAt: new Date().toISOString(),
          format: exportFormat,
          originalFileName: fileName
        },
        data: data
      }
    }

    const content = formatData(exportData, exportFormat, { indent })
    navigator.clipboard.writeText(content)
  }, [data, exportFormat, indent, includeMetadata, fileName, formatData])

  if (!data) {
    return null
  }

  return (
    <div className="export-panel">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="export-trigger"
        title="Export data"
      >
        📤 Export
      </button>
      
      {isOpen && (
        <div className="export-dropdown">
          <div className="export-header">
            <h3>Export Data</h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="close-btn"
            >
              ✕
            </button>
          </div>
          
          <div className="export-options">
            <div className="option-group">
              <label>Format:</label>
              <select 
                value={exportFormat} 
                onChange={(e) => setExportFormat(e.target.value)}
                className="format-select"
              >
                <option value="json">JSON (Pretty)</option>
                <option value="json-compact">JSON (Compact)</option>
                <option value="csv">CSV</option>
                <option value="xml">XML</option>
                <option value="yaml">YAML</option>
              </select>
            </div>
            
            {(exportFormat === 'json' || exportFormat === 'xml' || exportFormat === 'yaml') && (
              <div className="option-group">
                <label>Indentation:</label>
                <select 
                  value={indent} 
                  onChange={(e) => setIndent(parseInt(e.target.value))}
                  className="indent-select"
                >
                  <option value="2">2 spaces</option>
                  <option value="4">4 spaces</option>
                  <option value="1">1 tab</option>
                </select>
              </div>
            )}
            
            <div className="option-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeMetadata}
                  onChange={(e) => setIncludeMetadata(e.target.checked)}
                />
                Include export metadata
              </label>
            </div>
          </div>
          
          <div className="export-actions">
            <button onClick={copyToClipboard} className="action-btn secondary">
              📋 Copy to Clipboard
            </button>
            <button onClick={handleExport} className="action-btn primary">
              💾 Download File
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExportPanel