"use client";

import React, { useState } from "react";

type Piece = null | { color: "red" | "black"; king?: boolean };

const initialBoard = (): Piece[][] => {
  const board: Piece[][] = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => null));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = { color: "black" };
    }
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = { color: "red" };
    }
  }
  return board;
};

function inBounds(r: number, c: number) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function possibleMoves(board: Piece[][], r: number, c: number, capturesOnly = false) {
  const piece = board[r][c];
  if (!piece) return [] as [number, number][];

  const directions = piece.king ? [-1, 1] : piece.color === "red" ? [-1] : [1];
  const moves: [number, number][] = [];

  for (const direction of directions) {
    for (const columnDirection of [-1, 1]) {
      const middleRow = r + direction;
      const middleColumn = c + columnDirection;
      const targetRow = r + direction * 2;
      const targetColumn = c + columnDirection * 2;

      if (
        inBounds(middleRow, middleColumn) &&
        inBounds(targetRow, targetColumn) &&
        board[middleRow][middleColumn] &&
        board[middleRow][middleColumn]?.color !== piece.color &&
        !board[targetRow][targetColumn]
      ) {
        moves.push([targetRow, targetColumn]);
      }

      if (!capturesOnly) {
        const stepRow = r + direction;
        const stepColumn = c + columnDirection;
        if (inBounds(stepRow, stepColumn) && !board[stepRow][stepColumn]) {
          moves.push([stepRow, stepColumn]);
        }
      }
    }
  }

  return moves;
}

export default function Checkers() {
  const [board, setBoard] = useState<Piece[][]>(() => initialBoard());
  const [turn, setTurn] = useState<"red" | "black">("red");
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [continuingJump, setContinuingJump] = useState<[number, number] | null>(null);

  function handleSquareClick(r: number, c: number) {
    const p = board[r][c];
    if (selected) {
      const [sr, sc] = selected;
      const moves = possibleMoves(board, sr, sc, continuingJump !== null).map(([a, b]) => `${a},${b}`);
      if (moves.includes(`${r},${c}`)) {
        const nextBoard = board.map((row) => row.slice());
        nextBoard[r][c] = nextBoard[sr][sc];
        nextBoard[sr][sc] = null;
        const isCapture = Math.abs(r - sr) === 2;

        if (isCapture) {
          nextBoard[(r + sr) / 2][(c + sc) / 2] = null;
        }

        const movedPiece = nextBoard[r][c];
        if (movedPiece && ((movedPiece.color === "red" && r === 0) || (movedPiece.color === "black" && r === 7))) {
          nextBoard[r][c] = { ...movedPiece, king: true };
        }

        if (isCapture && possibleMoves(nextBoard, r, c, true).length > 0) {
          setBoard(nextBoard);
          setSelected([r, c]);
          setContinuingJump([r, c]);
          return;
        }

        setBoard(nextBoard);
        setSelected(null);
        setContinuingJump(null);
        setTurn((t) => (t === "red" ? "black" : "red"));
        return;
      }

      if (continuingJump) return;

      // if clicked own piece, change selection
      if (p && p.color === turn) {
        setSelected([r, c]);
        return;
      }
      // otherwise clear selection
      setSelected(null);
    } else {
      if (p && p.color === turn && (!continuingJump || (continuingJump[0] === r && continuingJump[1] === c))) {
        setSelected([r, c]);
      }
    }
  }

  const isContinuingJump = continuingJump !== null;

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Checkers</h1>
        <div className="text-sm opacity-80">
          Turn: {turn === "red" ? "🔴 Red" : "⚫ Black"}
          {isContinuingJump && <span className="ml-2">— Jump again</span>}
        </div>
      </div>

  <div className="checkers-board grid grid-cols-8 gap-0 border rounded">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const dark = (r + c) % 2 === 1;
            const isSelected = selected && selected[0] === r && selected[1] === c;
            const moves = selected
              ? possibleMoves(board, selected[0], selected[1], isContinuingJump).map(([a, b]) => `${a},${b}`)
              : [];
            const isMoveTarget = moves.includes(`${r},${c}`);
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => handleSquareClick(r, c)}
                aria-label={`Square ${r + 1}-${c + 1}${cell ? `, ${cell.color} piece${cell.king ? ", king" : ""}` : ""}`}
                className={`flex items-center justify-center square-button ${dark ? "square-dark" : "square-light"} ${isSelected ? "selected-square" : ""} ${isMoveTarget ? "move-target" : ""}`}
              >
                {cell ? (
                  <span className="relative inline-flex items-center justify-center">
                    <span aria-hidden className="piece-emoji">{cell.color === "red" ? "🔴" : "⚫"}</span>
                    {cell.king ? <span aria-hidden className="king-overlay">👑</span> : null}
                  </span>
                ) : null}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
