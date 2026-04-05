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

  useEffect(() => {
    const shapes = generatePieceShapes(gridSize);
    const arr = Array.from({ length: gridSize * gridSize }, (_, i) => i);
    arr.sort(() => Math.random() - 0.5);

    const trayStartY = puzzleSize + 40; 
    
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
  }, [gridSize, puzzleSize, pieceSize]);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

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
                borderColor: 'rgba(255,255,255,0.05)'
              }}
            />
          );
        })}
      </View>

      {/* 
        This is an invisible ScrollView. It sits natively exactly where the Tray pieces rest!
        Because it is zIndex 1, and pieces are zIndex 10:
        User touches the piece -> Grabs and drags.
        User touches empty space between pieces -> Hits ScrollView and scrolls!
      */}
      <Animated.ScrollView
        horizontal
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        style={{ 
          position: 'absolute', 
          top: puzzleSize + 20, 
          left: 0, 
          right: 0, 
          height: pieceSize * 1.5 + 40, 
          zIndex: 1 
        }}
        contentContainerStyle={{ width: pieces.length * (pieceSize * 1.3) + 40 }}
      />

      {/* Render The Draggable Jigsaw Pieces */}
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
            shape={piece.shape}
            scrollX={scrollX}
          />
        );
      })}
    </View>
  );
}
