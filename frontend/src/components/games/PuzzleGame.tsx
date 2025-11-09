import React, { useEffect } from "react"
import { useState } from "react";
import PuzzleBoard from "./PuzzleBoard";
import demoImage from "../../assets/puzzle.jpg";

const SIZE = 3;
const EMPTY_ID = SIZE * SIZE - 1;

type Props = { onGameOver?: (score: number) => void };

export default function PuzzleGame({ onGameOver }: Props) {
    const createSolvedMatrix = () => {
        let id = 0;
        const matrix = [];
        for (let r = 0; r < SIZE; r++) {
        const row = [];
        for (let c = 0; c < SIZE; c++) {
            row.push(id);
            id++;
        }
        matrix.push(row);
        }
        return matrix;
    };

    const [solved] = useState(createSolvedMatrix());
    const [board, setBoard] = useState(createSolvedMatrix());
    const [moves, setMoves] = useState(0);
    const [won, setWon] = useState(false);

    const findPosition = (matrix: number[][], id: number) => {
        for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (matrix[r][c] === id) return { r, c };
        }
        }
        return null;
    };

    const isContiguous = (p1: any, p2: any) => {
        const dr = Math.abs(p1.r - p2.r);
        const dc = Math.abs(p1.c - p2.c);
        return (dr === 1 && dc === 0) || (dr === 0 && dc === 1);
    };

    const checkWin = (matrix: number[][]) => {
        return JSON.stringify(matrix) === JSON.stringify(solved);
    };

    const moveIfPossible = (id: number) => {
        if (won) return;

        const pos = findPosition(board, id);
        const emptyPos = findPosition(board, EMPTY_ID);

        if (!pos || !emptyPos) return;
        if (!isContiguous(pos, emptyPos)) return;

        const newBoard = board.map(row => [...row]);
        newBoard[emptyPos.r][emptyPos.c] = id;
        newBoard[pos.r][pos.c] = EMPTY_ID;

        setBoard(newBoard);
        setMoves(m => m + 1);

        if (checkWin(newBoard)) setWon(true);
    };

    const shuffleBoard = () => {
        const temp = createSolvedMatrix();
        for (let i = 0; i < 200; i++) {
        const emptyPos = findPosition(temp, EMPTY_ID)!;
        const neighbors = [
            { r: emptyPos.r - 1, c: emptyPos.c },
            { r: emptyPos.r + 1, c: emptyPos.c },
            { r: emptyPos.r, c: emptyPos.c - 1 },
            { r: emptyPos.r, c: emptyPos.c + 1 },
        ].filter(p => p.r >= 0 && p.r < SIZE && p.c >= 0 && p.c < SIZE);

        const n = neighbors[Math.floor(Math.random() * neighbors.length)];
        const tmpId = temp[n.r][n.c];
        temp[emptyPos.r][emptyPos.c] = tmpId;
        temp[n.r][n.c] = EMPTY_ID;
        }
        return temp;
    };

    const resetGame = () => {
        setBoard(shuffleBoard());
        setMoves(0);
        setWon(false);
    };

    useEffect(() => {
        resetGame();
    }, []);

    useEffect(() => {
        if (won) {
            const score = Math.max(0, 100 - moves * 2);
            onGameOver && onGameOver(score);
        }
    }, [won]);

    const renderTile = (id: number, r: number, c: number) => {
        const isEmpty = id === EMPTY_ID;
        const srcRow = Math.floor(id / SIZE);
        const srcCol = id % SIZE;


        return (
            <button
            onClick={() => moveIfPossible(id)}
            className="border rounded-md shadow-sm"
            style={{
                width: "140px",  
                height: "140px",
                backgroundImage: isEmpty ? "none" : `url(${demoImage})`,
                backgroundSize: `${SIZE * 140}px ${SIZE * 140}px`, 
                backgroundPosition: `-${srcCol * 140}px -${srcRow * 140}px`, 
                backgroundRepeat: "no-repeat",
                cursor: isEmpty ? "default" : "pointer",
            }}
            />
            );
        };

    return (
        <div className="p-4 text-center">
        <h2 className="text-xl font-semibold mb-3">Puzzle Klotzi</h2>

        <PuzzleBoard board={board} renderTile={renderTile} />

        <p className="mt-4">Movimientos: {moves}</p>

        <button onClick={resetGame} className="px-3 py-1 bg-blue-600 text-white rounded">
            Reiniciar
        </button>

        {won && <p className="mt-3 text-green-600">¡Ganaste! 🎉</p>}
        </div>
    );
}