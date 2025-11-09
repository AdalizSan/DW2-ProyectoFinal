import { useCallback, useEffect, useState } from "react";
import type { BalloonType } from "./Balloon";
import { Balloon } from "./Balloon";
import "./styles/game.css";

const Game = ({ onGameOver }: { onGameOver: (score: number) => void }) => {
    const listColor = ["#ff6b6b", "#ffd93d", "#04afffff", "#8314d7ff", "#ec3ac5ff"];

    const [listaBalloon, setListaBalloon] = useState<BalloonType[]>([]);
    const [score, setScore] = useState(0);
    const [sec, setSec] = useState(30);

    useEffect(() => {
        const balloonInterval = setInterval(() => {
        createBalloon();
        }, 2000);

        const timer = setInterval(() => {
        setSec((prev) => prev - 1);
        }, 1000);
        return () => {
        clearInterval(balloonInterval);
        clearInterval(timer);
        };
    }, []);

    useEffect(() => {
        if (sec <= 0) {
        onGameOver(score);
        }
    }, [sec]);

    const createBalloon = () => {
        const newColor = Math.floor(Math.random() * listColor.length);
        const newBalloon: BalloonType = {
        color: listColor[newColor],
        top: Math.floor(Math.random() * 80),
        left: Math.floor(Math.random() * 80),
        size: Math.floor(Math.random() * (100 - 25 + 1) + 25),
        id: Date.now() + Math.random(),
        };
        setListaBalloon((prev) => [...prev, newBalloon]);
    };

    const deleteBalloon = useCallback((id: number, popped = false) => {
        setListaBalloon((prev) => prev.filter((b) => b.id !== id));
        if (popped) {
        setScore((prev) => prev + 1);
        createBalloon();
        }
    }, []);
    return (
        <div className="game-container">
        <div className="hud">
            <h2>Tiempo: {sec}s</h2>
            <h2>Puntaje: {score}</h2>
        </div>

        <div className="game-area">
            {listaBalloon.map((balloon) => (
            <Balloon key={balloon.id} {...balloon} deleteBalloon={deleteBalloon} />
            ))}
        </div>
        </div>
    );
    };

export default Game;