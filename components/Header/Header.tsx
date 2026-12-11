'use client'

import styles from './Header.module.css';
import Link from 'next/link';
import clsx from 'clsx';
import { useModalStore } from '@/stores/modalStore';
import HowToPlay from '@/components/HowToPlay/HowToPlay';
import Modal from '@/components/Modal/Modal';
import MusicPlayer from '../MusicPlayer/MusicPlayer';
import { useGamesStore } from '@/stores/gameStore';
import { useState } from 'react';

const Header = () => {
  const isModalOpened = useModalStore((state) => state.isModalOpened);
  const setIsModalOpened = useModalStore((state) => state.setIsModalOpened);
  const game = useGamesStore((state) => state.game);
  const [instructionOpened, setInstructionOpened] = useState(false);

  const player = game?.players.find((player) => player.id === game.currentPlayerId);
  const isComputerTurn = player?.name === 'Computer';

  return (
    <header className={styles.header}>
      <div className={clsx('container', styles.headerContainer)}>
        <button type="button" className={styles.menu}>
          <svg width="20" height="20">
            <use href="/sprite.svg#icon-menu" />
          </svg>
        </button>
        {/* <div className={styles.gameType}>
          <svg width="16" height="16">
            <use href="/sprite.svg#icon-users" />
          </svg>
          <p>Duel &#183; 2 players</p>
        </div> */}
        {/* <p className={styles.privatTable}>Private table</p> */}
        <Link href='/' className={styles.logo}>
          Gemstone Empire
          <span>{`The merchant's table`}</span>
        </Link>
        
        {/* <p className={styles.round}>
          <span>&#183;</span> Round 1
        </p> */}
        <button className={styles.howToPlay} type="button" onClick={()=> {setIsModalOpened(true), setInstructionOpened(true)}}>
          How to play
        </button>
        <MusicPlayer />
        {/* <button type="button" onClick={}>
          <svg width="20" height="20" className={styles.settings}>
            <use href="/sprite.svg#icon-settings" />
          </svg>
        </button>  */}
      </div>

    {isModalOpened && instructionOpened && !isComputerTurn && <Modal onClose={()=> {setIsModalOpened(false), setInstructionOpened(false)}}><HowToPlay/></Modal>}
    </header>
  );
};

export default Header;
