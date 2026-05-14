import { useState, useRef, useEffect } from 'react'
import './VideoGallery.css'

interface Video {
  id: string
  title: string
  youtubeUrl: string
  youtubeId: string
  thumbnail: string
}

interface VideoSection {
  title: string
  videos: Video[]
}

interface VideoGalleryProps {
  onClose: () => void
  initialX?: number
  initialY?: number
}

function VideoGallery({ onClose, initialX = 200, initialY = 100 }: VideoGalleryProps) {
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [sections, setSections] = useState<VideoSection[]>([])
  const windowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load videos from JSON
    fetch('/videos.json')
      .then(res => res.json())
      .then(data => setSections(data.sections || []))
      .catch(err => console.error('Failed to load videos:', err))
  }, [])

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

  const openVideo = (video: Video) => {
    window.open(video.youtubeUrl, '_blank')
  }

  return (
    <div
      ref={windowRef}
      className="video-gallery"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`
      }}
    >
      <div className="window-header" onMouseDown={handleMouseDown}>
        <div className="window-title">videos</div>
        <button className="window-close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="gallery-body">
        {sections.map((section, index) => (
          <div key={index} className="video-section">
            <div className="section-header">
              <span className="section-number">{String(index + 1).padStart(2, '0')}</span>
              <h2 className="section-title">{section.title}</h2>
            </div>
            <div className="video-grid">
              {section.videos.map(video => (
                <div
                  key={video.id}
                  className="video-item"
                  onClick={() => openVideo(video)}
                >
                  <div className="video-thumbnail">
                    <img src={video.thumbnail} alt={video.title} />
                    <div className="corner-indicators">
                      <span className="corner top-left"></span>
                      <span className="corner top-right"></span>
                      <span className="corner bottom-left"></span>
                      <span className="corner bottom-right"></span>
                    </div>
                  </div>
                  <div className="video-title">{video.title}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default VideoGallery