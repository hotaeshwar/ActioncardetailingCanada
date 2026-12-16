import React, { useEffect, useRef, useState } from 'react';
import carwashVideo from '../assets/images/carwash.mp4';

const Hero = () => {
  const videoRef = useRef(null);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [containerHeight, setContainerHeight] = useState('100vh');

  useEffect(() => {
    const detectIPad = (width, height) => (
      (width === 768 && height === 1024) ||
      (width === 820 && height === 1180) ||
      (width === 834 && height === 1194) ||
      (width === 1024 && height === 1366) ||
      (height === 768 && width === 1024) ||
      (height === 820 && width === 1180) ||
      (height === 834 && width === 1194) ||
      (height === 1024 && width === 1366) ||
      navigator.userAgent.includes('iPad') ||
      (navigator.userAgent.includes('Macintosh') && 'ontouchend' in document)
    );

    const updateLayout = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isIPad = detectIPad(width, height);

      setIsSmallScreen(width < 768 && !isIPad);

      if (width < 768 && !isIPad) {
        setContainerHeight(Math.min(height * 0.6, 500));
      } else if (isIPad) {
        setContainerHeight(Math.min(width * 0.5625, height * 0.6));
      } else if (width < 1024) {
        setContainerHeight(Math.min(height * 0.7, 600));
      } else {
        setContainerHeight('100vh');
      }
    };

    updateLayout();

    const video = videoRef.current;
    if (!video) {
      window.addEventListener('resize', updateLayout, { passive: true });
      return () => window.removeEventListener('resize', updateLayout);
    }

    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    const adjustVideoFit = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isIPad = detectIPad(width, height);
      const screenRatio = width / height;
      const videoRatio = 16 / 9;

      video.style.objectFit = 'cover';
      video.style.width = '100%';
      video.style.height = '100%';
      video.style.position = 'absolute';
      video.style.top = '0';
      video.style.left = '0';
      video.style.transform = 'translateZ(0)';

      if (isIPad) {
        video.style.objectPosition = 'center center';
        video.style.minWidth = '100%';
        video.style.minHeight = '100%';
      } else if (screenRatio > videoRatio) {
        video.style.objectPosition = 'center center';
      } else {
        video.style.objectPosition = 'center 40%';
      }
    };

    adjustVideoFit();

    let resizeTimeout;
    const throttledResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        updateLayout();
        adjustVideoFit();
      }, 200);
    };

    const handleOrientationChange = () => {
      setTimeout(() => {
        updateLayout();
        adjustVideoFit();
      }, 300);
    };

    window.addEventListener('resize', throttledResize, { passive: true });
    window.addEventListener('orientationchange', handleOrientationChange, { passive: true });

    let interactionListenerAdded = false;
    const enableVideo = async () => {
      try {
        await video.play();
      } catch (err) {
        console.log('Video play failed:', err);
      }
    };

    const playVideo = async () => {
      try {
        await video.play();
      } catch {
        if (!interactionListenerAdded) {
          interactionListenerAdded = true;
          document.addEventListener('click', enableVideo, { once: true });
          document.addEventListener('touchstart', enableVideo, { once: true });
          document.addEventListener('scroll', enableVideo, { once: true });
        }
      }
    };

    playVideo();

    return () => {
      window.removeEventListener('resize', throttledResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      if (interactionListenerAdded) {
        document.removeEventListener('click', enableVideo);
        document.removeEventListener('touchstart', enableVideo);
        document.removeEventListener('scroll', enableVideo);
      }
      clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <div 
      className="relative w-full overflow-hidden bg-black"
      style={{ 
        height: containerHeight,
        minHeight: isSmallScreen ? '300px' : '400px'
      }}
    >
      {/* Video background */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          className="w-full h-full"
          src={carwashVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster=""
          controls={false}
          crossOrigin="anonymous"
          disablePictureInPicture
          disableRemotePlayback
          x-webkit-airplay="deny"
          style={{
            objectFit: 'cover',
            objectPosition: 'center center',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
            WebkitTransform: 'translateZ(0)',
            WebkitBackfaceVisibility: 'hidden',
          }}
        />
      </div>

      {/* Responsive gradient overlay */}
      <div className="absolute bottom-0 left-0 w-full h-1/4 sm:h-1/3 md:h-1/3 lg:h-1/3 bg-gradient-to-t from-black/40 to-transparent z-10" />

      {/* Responsive scroll indicator */}
      <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 lg:bottom-10 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex flex-col items-center">
          <span className="text-white text-xs sm:text-sm md:text-base mb-1 sm:mb-2 tracking-widest font-medium drop-shadow-md">SCROLL</span>
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-sky-500/40 animate-pulse"></div>
            <div className="animate-bounce bg-sky-600/90 p-1.5 sm:p-2 rounded-full shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 lg:h-7 lg:w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;