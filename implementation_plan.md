# Image Puzzle Implementation Plan

This implementation plan focuses on building a puzzle game using the "Square Slice" method with Expo, NativeWind, and Reanimated to efficiently handle dynamic user uploads.

## User Review Required

> [!IMPORTANT]
> Please review the architecture and roadmap below. Are there any specific adjustments you'd like to make regarding the grid configuration or styling before we begin setting up the project?

## Proposed Changes

### Setup and Dependencies
- **Core:** Expo, NativeWind (Tailwind for React Native), and React Native Reanimated.
- **Packages:** `expo-image-picker`, `expo-file-system`, `react-native-reanimated`, `react-native-gesture-handler`, `nativewind`, `tailwindcss`, `expo-haptics`.

### Project Architecture
The app will follow a three-state flow:
1. **Selection:** User uploads and crops an image to a 1:1 ratio.
2. **Generation:** The app calculates a grid and "slices" the image into a shuffled array.
3. **Gameplay:** User drags pieces from a tray onto a grid using `GestureHandler`.

### Detailed Implementation Steps

#### Phase A: Image Processing
Use `expo-image-picker` to get the image URI. To align with the grid math, we will enforce a 1:1 aspect ratio during the crop phase.

#### Phase B: The Puzzle Piece Component
- **Grid Logic:** The grid size will be dynamic (e.g., $3 \times 3$, $4 \times 4$, $5 \times 5$, $6 \times 6$). We will define `TILE_SIZE` dynamically based on the screen width divided by the user-selected grid dimension.
- **The "Slice":** We will render an `<Image>` covering a wrapper `<View>` styled with `overflow-hidden`. To display a specific slice, we apply shifts via `top` and `left` properties (e.g., `top: -row * tileSize`).
- **Optimization:** We will wrap individual pieces in `React.memo` to prevent re-renders when other pieces are being dragged.

#### Phase C: Gesture Handling
We attach `GestureDetector` (from `react-native-gesture-handler`) on each piece:
1. **On Start:** Record the current position.
2. **On Update:** Track the piece's `translateX` and `translateY` offset interactively.
3. **On End:** Evaluate if the piece is within a tolerance radius (~20px) of its target coordinates. If so, snap it firmly into place, trigger haptics, and lock it.

#### Phase D: UI/UX Features
- **The Tray:** A horizontal `ScrollView` at the bottom of the screen to hold shuffled pieces.
- **The Ghost Grid:** A semi-transparent foundational grid in the center serving as a drop target guide.
- **Haptic Feedback:** Integrate `expo-haptics` for tactile feedback every time a piece successfully snaps into its target spot.
- **Victory State:** When all pieces are appropriately positioned, execute a `withSpring` animation via Reanimated to pop and scale the completed image.

## Verification Plan

### Automated/Manual Testing
1. **Image Picking:** Confirm that the chosen image enforces 1:1 cropping out-of-the-box.
2. **Slice Sizing:** Confirm that pieces precisely match the expected coordinates without rendering gaps.
3. **Interactivity:** Verify that drag-and-drop gestures update synchronously without lag.
4. **Completion Flow:** Assure that the win condition triggers properly once `currentPos === correctPos` is fulfilled for all items.
