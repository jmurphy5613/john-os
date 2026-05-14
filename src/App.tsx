import { useEffect, useState } from 'react'
import 'grained'
import File from './components/File'
import WordDocument from './components/WordDocument'
import TypedTitle from './components/TypedTitle'
import CarAnimation from './components/CarAnimation'
import VideoGallery from './components/VideoGallery'
import './App.css'

declare global {
  interface Window {
    grained: (element: string, options?: any) => void
  }
}

interface DesktopFile {
  name: string
  content: string
}

function App() {
  const [overlayOpacity, setOverlayOpacity] = useState(0.5)
  const [menuOpen, setMenuOpen] = useState(false)
  const [effectMode, setEffectMode] = useState<'grain' | 'noise'>('grain')
  const [noiseOpacity, setNoiseOpacity] = useState(0.12)
  const [noiseSpeed, setNoiseSpeed] = useState(5) // seconds per movement cycle
  const [openDocument, setOpenDocument] = useState<string | null>(null)
  const [desktopFiles, setDesktopFiles] = useState<DesktopFile[]>([])
  const [fileContents, setFileContents] = useState<Record<string, string>>({})
  const [showTitle, setShowTitle] = useState(true)

  const [grainParams, setGrainParams] = useState({
    animate: true,
    patternWidth: 250,
    patternHeight: 260,
    grainOpacity: 0.075,
    grainDensity: 1.5,
    grainWidth: 2.5,
    grainHeight: 2.4,
    grainChaos: 0.5,
    grainSpeed: 8
  })

  // Load files from desktop-files directory
  useEffect(() => {
    const loadFiles = async () => {
      try {
        // Fetch the list of files - in production you'd have an API endpoint
        // For now, we'll manually list the files we know exist
        const files = ['lore.txt']

        const loadedFiles: DesktopFile[] = []
        const contents: Record<string, string> = {}

        for (const filename of files) {
          try {
            const response = await fetch(`/desktop-files/${filename}`)
            if (response.ok) {
              const content = await response.text()
              const name = filename.replace('.txt', '')
              loadedFiles.push({ name, content })
              contents[name] = content
            }
          } catch (err) {
            console.error(`Failed to load ${filename}:`, err)
          }
        }

        setDesktopFiles(loadedFiles)
        setFileContents(contents)
      } catch (error) {
        console.error('Failed to load desktop files:', error)
      }
    }

    loadFiles()
  }, [])

  useEffect(() => {
    // Clean up any existing grain styles when switching modes
    const styleSheets = document.styleSheets
    for (let i = 0; i < styleSheets.length; i++) {
      try {
        const rules = styleSheets[i].cssRules || styleSheets[i].rules
        for (let j = rules.length - 1; j >= 0; j--) {
          const rule = rules[j] as CSSStyleRule
          if (rule.selectorText && rule.selectorText.includes('#grain-overlay::before')) {
            styleSheets[i].deleteRule(j)
          }
        }
      } catch (e) {
        // Skip cross-origin stylesheets
      }
    }

    if (effectMode === 'grain') {
      // Apply grain effect only in grain mode
      setTimeout(() => {
        const grainElement = document.getElementById('grain-overlay')
        if (grainElement && window.grained) {
          window.grained('#grain-overlay', grainParams)
        }
      }, 10)
    }
  }, [grainParams, effectMode])

  const updateGrainParam = (param: string, value: number | boolean) => {
    setGrainParams(prev => ({ ...prev, [param]: value }))
  }

  return (
    <div className="video-container">
      <video className="video-background" autoPlay muted loop playsInline>
        <source src="/video.mp4" type="video/mp4" />
        <source src="/video.webm" type="video/webm" />
        Your browser does not support the video tag.
      </video>

      <div className="dark-overlay" style={{ opacity: overlayOpacity }} />
      {effectMode === 'grain' ? (
        <div key="grain" id="grain-overlay" className="grain-overlay" />
      ) : (
        <div
          key="noise"
          className="noise-overlay"
          style={{
            opacity: noiseOpacity,
            animationDuration: `${noiseSpeed}s`
          }}
        />
      )}

      {/* Typed Title - Always visible */}
      <TypedTitle onComplete={() => {}} />

      {/* Car Animation - Always visible */}
      <CarAnimation />

      {/* Desktop Files */}
      {desktopFiles.map((file, index) => (
        <File
          key={file.name}
          icon={file.name === 'lore' ? '/file.avif' : '/folder.png'}
          title={file.name}
          initialX={50}
          initialY={50 + (index * 100)}
          onDoubleClick={() => setOpenDocument(file.name)}
        />
      ))}

      {/* Videos Folder */}
      <File
        icon="/folder.png"
        title="videos"
        initialX={50}
        initialY={150}
        onDoubleClick={() => setOpenDocument('videos')}
      />

      {/* Word Document Window */}
      {openDocument && openDocument !== 'videos' && fileContents[openDocument] && (
        <WordDocument
          title={`${openDocument}.txt`}
          content={fileContents[openDocument]}
          onClose={() => setOpenDocument(null)}
          initialX={200}
          initialY={100}
        />
      )}

      {/* Video Gallery Window */}
      {openDocument === 'videos' && (
        <VideoGallery
          onClose={() => setOpenDocument(null)}
          initialX={200}
          initialY={100}
        />
      )}

    </div>
  )
}

export default App
