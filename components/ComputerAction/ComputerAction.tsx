import styles from './ComputerAction.module.css';
import { useComputerTurn } from '@/hooks/useComputerTurn';
import { useComputerStore } from '@/stores/computerStore';
import { useGamesStore } from '@/stores/gameStore';
import { useModalStore } from '@/stores/modalStore';
import Image from 'next/image';
import { useEffect, useMemo } from 'react';


type CardLevel = 'level1' | 'level2' | 'level3';

const ComputerAction = () => {
    const game = useGamesStore((state) => state.game);
    const { isComputer, computerPlayerId} = useComputerStore();
    const action = useComputerTurn({game, isComputer, computerPlayerId});
    const player = game?.players.find((p) => p.id === game.currentPlayerId);
    const setIsModalOpened = useModalStore((state) => state.setIsModalOpened);

    const card = useMemo(() => {
        if (!action || !game) return null;
        const levels: CardLevel[] = ['level1', 'level2', 'level3'];

        const foundReservedCard = player?.reservedCards.find((c) => c.id === action.cardId);

        if (foundReservedCard) return foundReservedCard;
        
        
        for (const level of levels) {
            const foundCard = [
                ...game.cards[level].board,
                ...game.cards[level].deck,
            ].find((c) => c.id === action.cardId);

            if (foundCard) return foundCard;
        }

        return null;
    }, [action, game, player?.reservedCards]);
    

    return (
        <>
            <div>
                    <div className={styles.header}>
                        <Image src='/OpponentPortrait.png' alt='Photo' width={56} height={56}/>
                        <div className={styles.headerWrapper}>
                            <p className={styles.description}>Computer turn</p>
                            <h3 className={styles.title}>Lorenzo {`${action?.action === 'Take tokens' ? 'took gems' : action?.action === 'Buy card' ? 'bought a card' : action?.action === 'Reserve card' ? 'reserved a card' : 'return gems'}`}</h3>
                        </div>
                    </div>
                    <div className={styles.actionContainer}>
                            <p className={styles.textAction}> {`${action?.action === 'Take tokens' ? 'Taken from the bank' : action?.action === 'Buy card' ? 'development purchased' : action?.action === 'Reserve card' ? 'Development reserved' : 'Return to the bank'}`}</p>

                            {(action?.action === 'Take tokens') && 
                            <ul className={styles.tokensList}>
                                {action?.tokens?.map((token, index) => {return (
                                    <li key={index}>
                                        <svg
                                            width="53"
                                            height="53"
                                            className={`gem gem--${token} ${styles.gem}`}
                                        >
                                            <use href="sprite.svg#icon-Gem-token" />
                                        </svg>
                                        +1 {token === 'white' ? 'Diamond' : token === 'blue' ? 'Sapphire' : token === 'green' ? 'Emerald' : token === 'red' ? 'Ruby' : 'Onyx'}
                                    </li>
                                )})}
                            </ul>}

                            {(action?.action === 'Return tokens') && 
                            <ul className={styles.tokensList}>
                                {action?.tokens?.map((token, index) => {return (
                                    <li key={index}>
                                        <svg
                                            width="53"
                                            height="53"
                                            className={`gem gem--${token} ${styles.gem}`}
                                        >
                                            <use href="sprite.svg#icon-Gem-token" />
                                        </svg>
                                        -1 {token === 'white' ? 'Diamond' : token === 'blue' ? 'Sapphire' : token === 'green' ? 'Emerald' : token === 'red' ? 'Ruby' : 'Onyx'}
                                    </li>
                                )})}
                            </ul>}

                            {(action?.action === 'Buy card' && card) && 
                                <div className={styles.cardContainer}>
                                    <Image src={`/cards/${action.cardId}.jpg`} alt='Card' width={140} height={102}/>
                                    <div className={styles.cardInfo}>
                                        <svg width='20' height='20' className={`gem--${card?.resource ?? 'white'}`}><use href='/sprite.svg#icon-Gemstone'/></svg>
                                        <p className={styles.cardInfoText}>{`+1 ${
                                            card?.resource === 'white' ? 'Diamond' : card?.resource === 'blue' ? 'Sapphire' : card?.resource === 'green' ? 'Emerald' : card?.resource === 'red' ? 'Ruby' : 'Onyx'} bonus `}</p>
                                             
                                        <p className={styles.cardInfoTextSecond}>{`+ ${card.points} prestige`}</p>
                                        <p className={styles.cardInfoTextThird}>Paid</p>
                                        <ul className={styles.cardsPrice}>
                                                {(card.price.white > 0) && <li className={styles.white}><svg width='16' height='16' className='gem--white'><use href='/sprite.svg#icon-Gemstone'/></svg><p>{card.price.white}</p></li>}
                                                {(card.price.blue > 0) && <li className={styles.blue}><svg width='16' height='16' className='gem--blue'><use href='/sprite.svg#icon-Gemstone'/></svg><p>{card.price.blue}</p></li>}
                                                {(card.price.green > 0) && <li className={styles.green}><svg width='16' height='16' className='gem--green'><use href='/sprite.svg#icon-Gemstone'/></svg><p>{card.price.green}</p></li>}
                                                {(card.price.red > 0) && <li className={styles.red}><svg width='16' height='16' className='gem--red'><use href='/sprite.svg#icon-Gemstone'/></svg><p>{card.price.red}</p></li>}
                                                {(card.price.black > 0) && <li className={styles.black}><svg width='16' height='16' className='gem--black'><use href='/sprite.svg#icon-Gemstone'/></svg><p>{card.price.black}</p></li>}
                                            </ul>
                                    </div>
                                </div>}

                                {(action?.action === 'Reserve card' && card) && 
                                <div className={styles.cardContainer}>
                                    <Image src={`/cards/${action.cardId}.jpg`} alt='Card' width={140} height={102}/>
                                    <div className={styles.cardInfo}>
                                        <svg width='20' height='20' className={`gem--gold`}><use href='/sprite.svg#icon-Gemstone'/></svg>
                                        <p className={styles.cardInfoTextSecond}>+1 Gold joker</p>
                                        <p className={styles.cardInfoTextSecond}>{`${(player?.reservedCards.length ?? 0) + 1 } of 3 reserve slots filled`}</p>
                                        
                                    </div>
                                </div>}

                    </div> 
                    <div className={styles.footer}>
                            <p>Up next<span>Your turn</span></p>
                            <button type='button' className={styles.btn} onClick={() => setIsModalOpened(false)}>Continue</button>
                        </div>
                    
                </div>
        </>
    )
};

export default ComputerAction;