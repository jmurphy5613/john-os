import { useEffect, useState } from 'react';
import './CarAnimation.css';

const CarAnimation = () => {
  const [position, setPosition] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for right, -1 for left
  const steps = 8; // Number of steps for pixelated movement

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition(prev => {
        const nextPos = prev + direction;

        // Reverse direction at boundaries
        if (nextPos >= steps) {
          setDirection(-1);
          return steps;
        } else if (nextPos <= 0) {
          setDirection(1);
          return 0;
        }

        return nextPos;
      });
    }, 200); // Move every 200ms for staggered effect

    return () => clearInterval(interval);
  }, [direction]);

  // Calculate position with padding on both sides
  // We want the arrow close but not touching PA and NY
  // Since we're centering the arrow with translateX(-50%), we can use the full range
  const travelRange = 60; // Travel range with some spacing
  const startOffset = 20; // Start at 20% from left (space from PA)
  const calculatedPosition = startOffset + (position / steps) * travelRange;

  return (
    <div className="car-animation-container">
      <span className="location-label">PA</span>
      <span
        className="arrow"
        style={{
          left: `${calculatedPosition}%`,
          transform: `translateX(-50%) ${direction === 1 ? 'scaleX(1)' : 'scaleX(-1)'}`
        }}
      >
        &gt;
      </span>
      <span
        className="me-label"
        style={{
          left: `${calculatedPosition}%`
        }}
      >
        me
      </span>
      <span className="location-label">NY</span>
    </div>
  );
};

export default CarAnimation;