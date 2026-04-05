import React, { useState, useEffect } from 'react';
import { View, Dimensions } from 'react-native';
import PuzzlePiece from './PuzzlePiece';

const { width: screenWidth } = Dimensions.get('window');

interface EngineProps {
  imageUri: string;
  gridSize: number;
}

export default function PuzzleEngine({ imageUri, gridSize }: EngineProps) {
  const puzzleSize = screenWidth - 40; // 20 padding on left and right
  const pieceSize = puzzleSize / gridSize;
  
  const [pieces, setPieces] = useState<{ id: number, trayX: number, trayY: number }[]>([]);

  useEffect(() => {
    // Generate an array like [0, 1, 2, ..., N]
    const arr = Array.from({ length: gridSize * gridSize }, (_, i) => i);
    
    // Shuffle the array
    arr.sort(() => Math.random() - 0.5);

    // Calculate initial tray positions for each shuffled piece
    const trayStartY = puzzleSize + 60; // 60px padding below the puzzle board
    const piecesPerRow = Math.floor((screenWidth - 40) / pieceSize); 
    
    const configuredPieces = arr.map((id, index) => {
      return {
        id,
        // The default resting place of the piece:
        trayX: 20 + (index % piecesPerRow) * pieceSize,
        trayY: trayStartY + Math.floor(index / piecesPerRow) * pieceSize
      };
    });

    setPieces(configuredPieces);
  }, [gridSize, puzzleSize, pieceSize]);

  // If pieces haven't populated yet, return an empty view
  if (pieces.length === 0) return <View className="flex-1 w-full" />;

  return (
    <View style={{ flex: 1, width: '100%', position: 'relative' }}>
      
      {/* Ghost Target Grid Background */}
      <View 
        style={{ width: puzzleSize, height: puzzleSize, left: 20, top: 20, position: 'absolute' }} 
        className="bg-gray-800/40 rounded-sm"
      >
        {Array.from({ length: gridSize * gridSize }).map((_, i) => {
          const row = Math.floor(i / gridSize);
          const col = i % gridSize;
          return (
            <View 
              key={`ghost-${i}`}
              style={{
                width: pieceSize,
                height: pieceSize,
                position: 'absolute',
                top: row * pieceSize,
                left: col * pieceSize,
                borderWidth: 0.5,
                borderColor: 'rgba(255,255,255,0.1)'
              }}
            />
          );
        })}
      </View>

      {/* Render The Draggable Pieces */}
      {pieces.map((piece) => {
        const correctRow = Math.floor(piece.id / gridSize);
        const correctCol = piece.id % gridSize;
        const correctX = 20 + correctCol * pieceSize;
        const correctY = 20 + correctRow * pieceSize;

        return (
          <PuzzlePiece
            key={piece.id}
            id={piece.id}
            imageUri={imageUri}
            gridSize={gridSize}
            pieceSize={pieceSize}
            puzzleSize={puzzleSize}
            initialX={piece.trayX}
            initialY={piece.trayY}
            correctX={correctX}
            correctY={correctY}
          />
        );
      })}
    </View>
  );
}
