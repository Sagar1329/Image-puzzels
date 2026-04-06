import React, { useState, useEffect } from 'react';
import { View, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedScrollHandler } from 'react-native-reanimated';
import PuzzlePiece from './PuzzlePiece';
import { generatePieceShapes } from './jigsawShape';

const { width: screenWidth } = Dimensions.get('window');

interface EngineProps {
  imageUri: string;
  gridSize: number;
}

export default function PuzzleEngine({ imageUri, gridSize }: EngineProps) {
  const puzzleSize = screenWidth - 40; // 20 padding on left and right
  const pieceSize = puzzleSize / gridSize;
  
  const scrollX = useSharedValue(0);
  
  const [pieces, setPieces] = useState<{ 
    id: number; 
    trayX: number; 
    trayY: number;
    shape: { top: number; right: number; bottom: number; left: number };
  }[]>([]);

  const boardStartY = 20; // Aligned near the top of the container
  const trayStartY = boardStartY + puzzleSize + 40; 

  useEffect(() => {
    const shapes = generatePieceShapes(gridSize);
    const arr = Array.from({ length: gridSize * gridSize }, (_, i) => i);
    arr.sort(() => Math.random() - 0.5);

    // We map them in a single long horizontal row
    const configuredPieces = arr.map((id, index) => {
      return {
        id,
        trayX: 20 + index * (pieceSize * 1.3),
        trayY: trayStartY,
        shape: shapes[id],
      };
    });

    setPieces(configuredPieces);
  }, [gridSize, puzzleSize, pieceSize, trayStartY]);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  if (pieces.length === 0) return <View className="flex-1 w-full" />;

  return (
    <View style={{ flex: 1, width: '100%', position: 'relative' }}>
      
      {/* Vibrant Ghost Target Grid Background */}
      <View 
        style={{ width: puzzleSize, height: puzzleSize, left: 20, top: boardStartY, position: 'absolute' }} 
        className="bg-slate-900/60 rounded-xl border-2 border-dashed border-cyan-500/40"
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
                borderColor: 'rgba(34,211,238,0.1)' // faint cyan grid lines
              }}
            />
          );
        })}
      </View>

      {/* 
        This is the visual and functional tray.
        Styled vibrantly like a glowing futuristic shelf!
      */}
      <Animated.ScrollView
        horizontal
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={true}
        indicatorStyle="white"
        style={{ 
          position: 'absolute', 
          top: trayStartY - 10,  // Pull up the border closer to the pieces
          left: 0, 
          right: 0, 
          height: pieceSize * 1.5 + 20, // Reduced from pieceSize * 1.5 + 40
          zIndex: 1,
          backgroundColor: '#1e293b', 
          borderTopWidth: 2,
          borderBottomWidth: 2,
          borderColor: '#22d3ee', 
          shadowColor: '#22d3ee',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.4,
          elevation: 10,
        }}
        contentContainerStyle={{ width: pieces.length * (pieceSize * 1.3) + 40 }}
      />

      {/* Render The Draggable Jigsaw Pieces */}
      {pieces.map((piece) => {
        const correctRow = Math.floor(piece.id / gridSize);
        const correctCol = piece.id % gridSize;
        const correctX = 20 + correctCol * pieceSize;
        const correctY = boardStartY + correctRow * pieceSize;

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
            shape={piece.shape}
            scrollX={scrollX}
          />
        );
      })}
    </View>
  );
}
