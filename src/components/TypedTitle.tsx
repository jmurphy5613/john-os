import { useEffect, useRef } from 'react'
import Typed from 'typed.js'
import './TypedTitle.css'

interface TypedTitleProps {
  onComplete?: () => void
}

function TypedTitle({ onComplete }: TypedTitleProps) {
  const typedRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!typedRef.current) return

    const typed = new Typed(typedRef.current, {
      strings: ['hi, im john'],
      typeSpeed: 80,
      startDelay: 500,
      showCursor: true,
      cursorChar: '_',
      onComplete: (self) => {
        // Hide cursor but keep the space
        setTimeout(() => {
          if (self.cursor) {
            self.cursor.style.visibility = 'hidden'
          }
          // Call onComplete callback if provided
          onComplete?.()
        }, 1000)
      }
    })

    return () => {
      typed.destroy()
    }
  }, []) // Empty dependency array - only run once on mount

  return (
    <div className="typed-title-container">
      <h1 className="typed-title">
        <span ref={typedRef}></span>
      </h1>
    </div>
  )
}

export default TypedTitle