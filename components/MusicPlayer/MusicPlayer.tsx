'use client';

import  styles  from './MusicPlayer.module.css'
import { useRef, useState } from 'react';

const MusicPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const toggleMusic = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    audio.volume = 0.25;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error('Cannot play audio:', error);
      }
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/background.mp3"
        loop
      />

      <button onClick={toggleMusic} type="button" className={styles.volume}>
        {isPlaying ? 
            <svg width="20" height="20">
                <use href="/sprite.svg#icon-volume-2" />
            </svg>  
            : 
            <svg width="20" height="20">
                <use href="/sprite.svg#icon-volume-x" />
          </svg>}
      </button>
    </>
  );
}

export default MusicPlayer;