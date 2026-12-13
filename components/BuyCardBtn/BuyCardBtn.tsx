import axios from 'axios'
import { useMutation } from '@tanstack/react-query';
import type { Game } from '@/types/game';
import { useGamesStore } from '@/stores/gameStore';
import { useCardStore } from '@/stores/cardStore';
import { useActionStore } from '@/stores/actionStore';
import { useSelectedTokensStore } from '@/stores/selectedTokensStore'
import { useComputerStore } from '@/stores/computerStore';
import { useComputerTurn } from '@/hooks/useComputerTurn';
import { useEffect } from 'react';
import { useModalStore } from '@/stores/modalStore';


const BuyCardBtn = () => {
    const { game } = useGamesStore();
    const setGame = useGamesStore((state) => state.setGame);
    const { cardId, cardPoints } = useCardStore();
    const isCardSelected = useCardStore((state) => state.isCardSelected);
    const setIsCardSelected = useCardStore((state) => state.setIsCardSelected);
    const setCardId = useCardStore((state) => state.setCardId);
    const addAction = useActionStore(state => state.addAction);
    const isTierSelected = useCardStore((state) => state.isTierSelected);
    const { isActive } = useSelectedTokensStore();
    const computerPlayerId = useComputerStore((state) => state.computerPlayerId);
    const isComputer = useComputerStore((state) => state.isComputer);
    const isModalOpened  = useModalStore((state) => state.isModalOpened);
    const  setIsModalOpened  = useModalStore((state) => state.setIsModalOpened);

    const isTokenSelected = Object.entries(isActive).some(([color, value]) => value === true);
    const player = game?.players.find((player) => player.id === game.currentPlayerId);
    const reservedCard = player?.reservedCards.find((card) => card.id === cardId);
    const previousNobles = player?.nobles ?? [];

    const mutation = useMutation({
        mutationFn: async (cardId: number) => {
            const { data } = await axios.patch<{ game: Game }>('https://gemstone-empire-backend.onrender.com/action/cards/buyCard', {'playerId': game?.currentPlayerId, 'cardId': cardId});

            return {
                game: data.game
            }
        },
        onSuccess: (data) => {
            const updatedPlayer = data.game.players.find(
                (p) => p.id !== data.game.currentPlayerId
            );

            const updatedNobles = updatedPlayer?.nobles ?? [];
            
            addAction({
                id: crypto.randomUUID(),
                playerName: player?.name || 'Player',
                action: `${(reservedCard ? 'bought a reserved card' : 'bought a card')}`,
                cardPoints: cardPoints
            });
            setGame(data.game);
            
            if (updatedNobles.length > previousNobles.length) {
                addAction({
                id: crypto.randomUUID(),
                playerName: player?.name || 'Player',
                action: 'took noble',
                cardPoints: player?.nobles[player?.nobles.length - 1].points ?? 0
                });
            }
            setIsCardSelected(false);
            setCardId(0);
            
        },
        onError: (error) => {
            if (axios.isAxiosError(error)) {
                const message = error.response?.data?.message;

                console.log(message);
            }
        }
    })

    const computerAction = useComputerTurn({ game, isComputer, computerPlayerId});

    useEffect(() => {
        if (
            game?.currentPlayerId !== computerPlayerId ||
            !player ||
            computerAction?.action !== 'Buy card' ||
            !computerAction.cardId ||
            mutation.isPending
        ) {
            return;
        }

        if (!isModalOpened) {
            mutation.mutate(computerAction.cardId);
            return;
        }

        const timeout = setTimeout(() => {
            mutation.mutate(computerAction.cardId!);
        }, 10000);

        
    return () => { return clearTimeout(timeout)};

    }, [
        game?.currentPlayerId,
        computerPlayerId,
        player,
        computerAction,
        mutation.isPending,
        isModalOpened,
    ]);

    const handleClick = () => {
        mutation.mutate(cardId);
    }

    return (
    <button className={`actionBtn ${isCardSelected && 'actionBtnActive'} `} type='button' onClick={handleClick} disabled={isTierSelected || isTokenSelected}>
        <svg width='16' height='16'>
            <use href='sprite.svg#icon-shopping-bag'/>
        </svg>
        Buy a card
    </button>
    )
    
}

export default BuyCardBtn;