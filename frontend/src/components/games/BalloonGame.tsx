import React from 'react';
import Game from './Game';

type Props = {
  onGameOver: (score: number) => void;
};

const BalloonGame: React.FC<Props> = ({ onGameOver }) => {
  return <Game onGameOver={onGameOver} />;
};

export default BalloonGame;