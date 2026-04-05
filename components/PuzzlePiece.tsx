import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, runOnJS, SharedValue } from 'react-native-reanimated';
import Svg, { Image as SvgImage, ClipPath, Path, Defs, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { createPuzzlePath } from './jigsawShape';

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
  shape: { top: number; right: number; bottom: number; left: number };
  scrollX: SharedValue<number>;
}

export default React.memo(function PuzzlePiece({ 
  id, imageUri, gridSize, pieceSize, puzzleSize, 
  initialX, initialY, correctX, correctY, shape, scrollX 
}: Props) {
  const row = Math.floor(id / gridSize);
  const col = id % gridSize;

  const translateX = useSharedValue(initialX);
  const translateY = useSharedValue(initialY);
  const isDragging = useSharedValue(false);
  const isLocked = useSharedValue(false);
  const isOnBoard = useSharedValue(false);

  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const zIndex = useSharedValue(10); // Pieces default to 10 to sit ABOVE the tray scroll view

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

      if (dist < pieceSize * 0.4) {
        translateX.value = withSpring(correctX, { stiffness: 300, damping: 20 });
        translateY.value = withSpring(correctY, { stiffness: 300, damping: 20 });
        isLocked.value = true;
        isOnBoard.value = true;
        runOnJS(snapHaptic)();
      } else {
        // If dropped inside the game board area (Y is above the tray start)
        if (translateY.value < puzzleSize) {
          isOnBoard.value = true;
        } else {
          // If dropped in the tray area, return to its managed spot
          isOnBoard.value = false;
          translateX.value = withSpring(initialX - scrollX.value);
          translateY.value = withSpring(initialY);
        }
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    let currentX = translateX.value;
    let currentY = translateY.value;

    if (!isDragging.value && !isLocked.value && !isOnBoard.value) {
      // If it's resting in the tray, follow the simulated scroll offset smoothly
      currentX = initialX - scrollX.value;
      currentY = initialY;
      // Keep translateX updated secretly so when we pick it up, it starts from the right place
      translateX.value = currentX;
      translateY.value = currentY;
    }

    return {
      transform: [
        { translateX: currentX },
        { translateY: currentY },
        { scale: isDragging.value ? 1.05 : 1 }
      ],
      zIndex: zIndex.value,
      opacity: isLocked.value ? 1 : 0.95,
    };
  });

  // Since tabs protrude logic adds ~0.25 on each side, our SVG needs to be 1.5x the pieceSize
  const viewBoxSize = pieceSize * 1.5;
  const offsetHitbox = pieceSize * 0.25;

  const pathD = useMemo(() => {
    return createPuzzlePath(pieceSize, shape.top, shape.right, shape.bottom, shape.left);
  }, [pieceSize, shape]);

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: viewBoxSize,
            height: viewBoxSize,
            // Offset view so that visually the piece sits physically at translateX/Y mapped to its top-left square corner
            left: -offsetHitbox,
            top: -offsetHitbox,
            elevation: isDragging.value ? 5 : 0,
          },
          animatedStyle
        ]}
      >
        <Svg height={viewBoxSize} width={viewBoxSize}>
          <Defs>
            <ClipPath id={`clip-${id}`}>
              <G x={offsetHitbox} y={offsetHitbox}>
                {/* 
                  Instead of filling just black, we will apply a very faint stroke if it wasn't a clipPath, 
                  but since it's a clipPath, its shape cuts out the Image.
                */}
                <Path d={pathD} />
              </G>
            </ClipPath>
          </Defs>
          {/* We translate the image back so the clipped segment matches the overall puzzle */}
          <SvgImage
            href={{ uri: imageUri }}
            width={puzzleSize}
            height={puzzleSize}
            x={offsetHitbox - col * pieceSize}
            y={offsetHitbox - row * pieceSize}
            clipPath={`url(#clip-${id})`}
            preserveAspectRatio="xMidYMid slice"
          />
          {/* We draw the outline border over the image explicitly! */}
          <G x={offsetHitbox} y={offsetHitbox}>
             <Path d={pathD} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.1} />
          </G>
        </Svg>
      </Animated.View>
    </GestureDetector>
  );
});
