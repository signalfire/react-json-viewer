import { useState, useCallback, useRef, useEffect } from 'react'
import './SearchBar.css'

const SearchBar = ({ onSearch, totalMatches = 0, onNavigateMatch }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0)
  const [isCaseSensitive, setIsCaseSensitive] = useState(false)
  const [isRegexMode, setIsRegexMode] = useState(false)
  const inputRef = useRef(null)

  const handleSearchChange = useCallback((value) => {
    setSearchTerm(value)
    setCurrentMatchIndex(0)
    
    let processedTerm = value
    
    if (isRegexMode && value) {
      try {
        new RegExp(value, isCaseSensitive ? 'g' : 'gi')
      } catch {
        return
      }
    }
    
    onSearch(processedTerm, { 
      caseSensitive: isCaseSensitive, 
      isRegex: isRegexMode 
    })
  }, [onSearch, isCaseSensitive, isRegexMode])

  const handleInputChange = useCallback((e) => {
    handleSearchChange(e.target.value)
  }, [handleSearchChange])

  const clearSearch = useCallback(() => {
    setSearchTerm('')
    setCurrentMatchIndex(0)
    onSearch('', { caseSensitive: isCaseSensitive, isRegex: isRegexMode })
    inputRef.current?.focus()
  }, [onSearch, isCaseSensitive, isRegexMode])

  const navigateToNext = useCallback(() => {
    if (totalMatches > 0) {
      const nextIndex = (currentMatchIndex + 1) % totalMatches
      setCurrentMatchIndex(nextIndex)
      onNavigateMatch?.(nextIndex, 'next')
    }
  }, [currentMatchIndex, totalMatches, onNavigateMatch])

  const navigateToPrevious = useCallback(() => {
    if (totalMatches > 0) {
      const prevIndex = currentMatchIndex === 0 ? totalMatches - 1 : currentMatchIndex - 1
      setCurrentMatchIndex(prevIndex)
      onNavigateMatch?.(prevIndex, 'previous')
    }
  }, [currentMatchIndex, totalMatches, onNavigateMatch])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        navigateToPrevious()
      } else {
        navigateToNext()
      }
    } else if (e.key === 'Escape') {
      clearSearch()
    }
  }, [navigateToNext, navigateToPrevious, clearSearch])

  const toggleCaseSensitive = useCallback(() => {
    setIsCaseSensitive(prev => {
      const newValue = !prev
      if (searchTerm) {
        handleSearchChange(searchTerm)
      }
      return newValue
    })
  }, [searchTerm, handleSearchChange])

  const toggleRegexMode = useCallback(() => {
    setIsRegexMode(prev => {
      const newValue = !prev
      if (searchTerm) {
        handleSearchChange(searchTerm)
      }
      return newValue
    })
  }, [searchTerm, handleSearchChange])

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleGlobalKeyDown)
    return () => document.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  return (
    <div className="search-bar">
      <div className="search-input-container">
        <div className="search-input-wrapper">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search JSON... (Ctrl+F)"
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="search-input"
          />
          {searchTerm && (
            <button 
              onClick={clearSearch}
              className="clear-btn"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>
        
        <div className="search-options">
          <button
            onClick={toggleCaseSensitive}
            className={`option-btn ${isCaseSensitive ? 'active' : ''}`}
            title="Case sensitive"
          >
            Aa
          </button>
          <button
            onClick={toggleRegexMode}
            className={`option-btn ${isRegexMode ? 'active' : ''}`}
            title="Regular expression"
          >
            .*
          </button>
        </div>
      </div>

      {searchTerm && (
        <div className="search-navigation">
          <div className="match-counter">
            {totalMatches > 0 ? (
              <>
                <span className="current-match">{currentMatchIndex + 1}</span>
                <span className="separator"> of </span>
                <span className="total-matches">{totalMatches}</span>
              </>
            ) : (
              <span className="no-matches">No matches</span>
            )}
          </div>
          
          <div className="nav-buttons">
            <button
              onClick={navigateToPrevious}
              disabled={totalMatches === 0}
              className="nav-btn"
              title="Previous match (Shift+Enter)"
            >
              ▲
            </button>
            <button
              onClick={navigateToNext}
              disabled={totalMatches === 0}
              className="nav-btn"
              title="Next match (Enter)"
            >
              ▼
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchBar