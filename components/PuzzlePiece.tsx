import React from 'react';
import { View, Image } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, runOnJS } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface Props {
  id: number;
  imageUri: string;
  gridSize: number;
  pieceSize: number;
  puzzleSize: number;
  initialX: number;
  initialY: number;
  correctX: number;
  correctY: number;
}

export default React.memo(function PuzzlePiece({ 
  id, imageUri, gridSize, pieceSize, puzzleSize, 
  initialX, initialY, correctX, correctY 
}: Props) {
  const row = Math.floor(id / gridSize);
  const col = id % gridSize;

  const translateX = useSharedValue(initialX);
  const translateY = useSharedValue(initialY);
  const isDragging = useSharedValue(false);
  const isLocked = useSharedValue(false);

  const startX = useSharedValue(initialX);
  const startY = useSharedValue(initialY);
  const zIndex = useSharedValue(1);

  const snapHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      if (isLocked.value) return;
      isDragging.value = true;
      zIndex.value = 100;
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      if (isLocked.value) return;
      translateX.value = startX.value + e.translationX;
      translateY.value = startY.value + e.translationY;
    })
    .onEnd(() => {
      if (isLocked.value) return;
      isDragging.value = false;
      zIndex.value = 1;
      
      const dist = Math.sqrt(
        Math.pow(translateX.value - correctX, 2) + Math.pow(translateY.value - correctY, 2)
      );

      // If dropped within 40% of its size from the target, snap it!
      if (dist < pieceSize * 0.4) {
        translateX.value = withSpring(correctX, { stiffness: 300, damping: 20 });
        translateY.value = withSpring(correctY, { stiffness: 300, damping: 20 });
        isLocked.value = true;
        runOnJS(snapHaptic)();
      } else {
        // Return to where we found it
        translateX.value = withSpring(initialX);
        translateY.value = withSpring(initialY);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: isDragging.value ? 1.1 : 1 }
      ],
      zIndex: zIndex.value,
      opacity: isLocked.value ? 1 : 0.85, // Locked pieces look solid, draggable ones are slightly dim
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: pieceSize,
            height: pieceSize,
            overflow: 'hidden',
            borderWidth: 1, // Let style dictate border natively instead of tailwind for anim performance
            borderColor: 'rgba(255,255,255,0.2)',
          },
          animatedStyle
        ]}
        className="rounded-sm shadow-xl"
      >
        <Image 
          source={{ uri: imageUri }}
          style={{
            width: puzzleSize,
            height: puzzleSize,
            position: 'absolute',
            top: -row * pieceSize,
            left: -col * pieceSize,
          }}
          resizeMode="cover"
        />
      </Animated.View>
    </GestureDetector>
  );
});
