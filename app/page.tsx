'use client'
import styles from './page.module.css';
import { useState, useEffect } from "react";
import { useMutation } from '@tanstack/react-query';
import axios from 'axios'
import { useRouter } from 'next/navigation';
import { useGamesStore } from '@/stores/gameStore';
import type { Game } from "@/types/game";
import { useComputerStore } from '@/stores/computerStore';

export default function Home() {
  const [firstName, setFirstName] = useState("");
  const [secondName, setSecondName] = useState("");
  const { isComputer } = useComputerStore();
  const { setGame } = useGamesStore();
  const setIsComputer = useComputerStore((state) => state.setIsComputer)

  const router = useRouter();

  useEffect(() => {
    useGamesStore.getState().setGame(null);
    useGamesStore.persist.clearStorage();
  }, []);

  const mutation = useMutation({
    mutationFn: async (newPlayers: string[]) => {

        const gameRes = await axios.post<Game>(
            'https://gemstone-empire-backend.onrender.com/game'
        );
        const playersRes = await axios.post<Game>(
            'https://gemstone-empire-backend.onrender.com/players',
            { players: newPlayers }
        );
       
        return {
            game: playersRes.data
        };
    },

    onSuccess: (data) => {
        setGame(data.game);
        
        router.push('/game-duel');
    },

    onError: (error) => {
        console.error("Failed to create game", error);
    },
});

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newPlayers = [firstName.trim(), isComputer ? 'Computer' : secondName.trim()];
    
    mutation.mutate(newPlayers);
  }

  return (
    <div className='page'>
      <main className='main'>
        <div className={`container ${styles.homeContainer}`}>
          <div className={styles.subtitleContainer}>
            <h2 className={styles.subtitle}>A seat at the merchant’s table.</h2>
            <p className={styles.subtitleDescription}>
              Gather your fellow merchants. A new pursuit of prestige awaits.
            </p>
          </div>
          <div className={styles.row}>
          <div className={styles.imageWrapper}>
            <p className={styles.textAccent}><svg width='16' height='16'><use href='sprite.svg#icon-Gemstone'/></svg>The art of the trade</p>
            <h1 className={styles.title}>From a handful of gems,<br />
                to a legacy of splendor.  
            </h1>
            <p className={styles.titleDescription}>Collect precious gems, build a thriving trade, and win the favor of noble patrons. <br />
              The most prestigious merchant prevails.</p>
          </div>

          <div className={styles.formWrapper}>
            <h3 className={styles.formTitle}>Prepare your table</h3>
            <p className={styles.formSutitle}>Add 2 players to begin. Play together on this device.</p>

            <form onSubmit={handleSubmit} className={styles.addPlayerForm}>
              <label htmlFor="firstPlayerName">First player name <span>*</span></label>
              <input
                id="firstPlayerName"
                name="name"
                type="text"
                placeholder="Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                minLength={2}
                maxLength={10}
                required
              />

              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={isComputer}
                  onChange={(e) => setIsComputer(e.target.checked)}
                  className={styles.checkbox}
                />
                  Play against computer
              </label>

              {!isComputer && (
                <>
                  <label htmlFor="secondPlayerName">
                    Second player name <span>*</span>
                  </label>

                  <input
                    id="secondPlayerName"
                    name="name"
                    type="text"
                    placeholder="Name"
                    value={secondName}
                    onChange={(e) => setSecondName(e.target.value)}
                    minLength={2}
                    maxLength={10}
                    required
                  />
                </>
)}

              <p className='textInstruction'>The name other merchants will see. 2–10 characters.</p>
      
              <div className={styles.btnWrapper}>
                <button type="submit" disabled={mutation.isPending} className={styles.formAddBtn}>
                  {mutation.isPending ? (
                    "Creating..."
                    ) : (
                    <>
                      <svg width="12" height="12" className={styles.plusIcon}>
                        <use href="sprite.svg#icon-plus" />
                      </svg>
                      Add Players
                    </>
                    )}
                </button>
              </div>
              {mutation.isError && <p className={styles.error}>Something went wrong. Try again.</p>} 
            </form>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}
