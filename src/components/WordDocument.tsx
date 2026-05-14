import { useState, useRef, useEffect } from 'react'
import './WordDocument.css'

interface WordDocumentProps {
  title: string
  content: string
  onClose: () => void
  initialX?: number
  initialY?: number
}

function WordDocument({ title, content, onClose, initialX = 200, initialY = 100 }: WordDocumentProps) {
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const windowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y
        })
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, dragOffset])

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    const rect = windowRef.current?.getBoundingClientRect()
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
      setIsDragging(true)
    }
  }

  return (
    <div
      ref={windowRef}
      className="word-document"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`
      }}
    >
      <div className="window-header" onMouseDown={handleMouseDown}>
        <div className="window-title">{title}</div>
        <button className="window-close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="document-body">
        <pre className="document-text">{content}</pre>
      </div>
    </div>
  )
}

export default WordDocument