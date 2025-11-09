import React from "react";

interface PuzzleBoardProps {
    board: number[][];
    renderTile: (id: number, r: number, c: number) => JSX.Element;
}

export default function PuzzleBoard({ board, renderTile }: PuzzleBoardProps) {
    return (
        <div className="inline-block bg-gray-50 p-2 rounded-lg shadow">
            <div className="grid grid-cols-3 gap-1">
                {board.map((row, r) =>
                row.map((id, c) => (
                    <div key={`cell-${r}-${c}`}>
                    {renderTile(id, r, c)}
                    </div>
                ))
                )}
            </div>
        </div>
    );
}