'use client'

import TokenBank from '@/components/TokenBank/TokenBank';
import NoblePatrons from '@/components/NoblePatrons/NoblePatrons'
import DevelopmentCards from '@/components/DevelopmentCards/DevelopmentCards'
import Opponent from '@/components/Opponent/Opponent'
import ButtonBox from '@/components/ButtonBox/ButtonBox'
import TableActive from '@/components/TableActive/TableActive'
import YourMerchant from '@/components/YourMerchant/YourMerchant'
import GemColection from '@/components/YourGemColection/YourGemCollection'
import YourBonuses from '@/components/YourBonuses/YourBonuses'
import YourReservedCards from '@/components/YourReservedCards/YourReservedCards'
import ReturnTokens from '@/components/ReturnTokens/ReturnTokens'
import Modal from '@/components/Modal/Modal'; 
import Winner from '@/components/Winner/Winner'
import { useModalStore } from '@/stores/modalStore';
import { useGamesStore } from '@/stores/gameStore';
import { useComputerStore } from '@/stores/computerStore';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ComputerAction from '@/components/ComputerAction/ComputerAction';


export default function GameTable() {
  const setIsModalOpened = useModalStore((state) => state.setIsModalOpened);
  const isModalOpened = useModalStore((state) => state.isModalOpened);
  const { isComputer, computerPlayerId} = useComputerStore();
  const setComputerPlayerId = useComputerStore((state) => state.setComputerPlayerId);
  const game = useGamesStore((state) => state.game);
  const [hydrated, setHydrated] = useState(false);
  const router = useRouter();

  const currentPlayer = game?.players.find((player) => player.id === game.currentPlayerId);
  const computer = game?.players.find(
      (player) => player.name === 'Computer'
    );
  const isComputerTurn = currentPlayer === computer;
  
  useEffect(() => {
    const hydrate = async () => {
      await useGamesStore.persist.rehydrate();
      setHydrated(true);
    };

    hydrate();
  }, []);

  useEffect(() => {
    if (hydrated && game?.players.length !== 2) {
        router.replace('/');
    }
  }, [hydrated, game, router]);

  
  useEffect(() => {
    if (!isComputer || !game?.players) return;

    if (computer) {
      setComputerPlayerId(computer.id);
    }

  }, [isComputer, setComputerPlayerId, game?.players, computer]);

  useEffect(() => {
    
    setIsModalOpened(true);
    
  }, [
    game?.currentPlayerId,
    computerPlayerId,
    setIsModalOpened,
    isComputerTurn,
    isComputer ,
    game?.players
  ]);



  
  if (!hydrated || game?.players.length !== 2) {
    return null;
  } 

  return (
    <main className={`${isComputerTurn && 'game-board disabled'} game-board`}>
    <div className="container">
      <TokenBank/>
      <div className='cardsWrapper'>
        <NoblePatrons/>
        <DevelopmentCards />
      </div>
      <div className='columnWrapper'>
        <Opponent />
        < ButtonBox/>
        <TableActive />
      </div>
    </div>
    <div className="footer">
      <div className='container'>
        <YourMerchant /> 
        <GemColection />
        <YourBonuses />
        <YourReservedCards />
      </div>
    </div>
    {isComputerTurn && isModalOpened && <Modal onClose={()=> setIsModalOpened(false)}><ComputerAction/></Modal>}
    {((currentPlayer?.totalTokens ?? 0) > 10) && isComputerTurn && <div className='visually-hidden'><ReturnTokens/></div>}
    {((currentPlayer?.totalTokens ?? 0) > 10) && !isComputerTurn && <Modal onClose={()=> setIsModalOpened(false)}><ReturnTokens/></Modal>}
    {game?.finalRound && game?.winner && <Modal onClose={()=> setIsModalOpened(false)}><Winner winner={game.winner} points={game.winner.points}/></Modal>}
    </main>
  );
}
