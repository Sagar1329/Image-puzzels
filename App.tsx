import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Pressable } from 'react-native';
import './global.css';

export default function App() {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 items-center justify-center bg-gray-900">
        <Text className="text-white text-2xl font-bold mb-8">System Check</Text>
        
        <Pressable 
          onPressIn={() => (scale.value = withSpring(1.2))}
          onPressOut={() => (scale.value = withSpring(1))}
        >
          <Animated.View 
            style={animatedStyle}
            className="h-32 w-32 bg-blue-500 rounded-xl items-center justify-center shadow-lg"
          >
            <Text className="text-white font-semibold">Press Me!</Text>
          </Animated.View>
        </Pressable>
        
        <StatusBar style="light" />
      </View>
    </GestureHandlerRootView>
  );
}
