import React, { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Pressable } from 'react-native';
import ImagePickerComponent from './components/ImagePicker';
import './global.css';

export default function App() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gridSize, setGridSize] = useState(3);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 items-center justify-center bg-gray-900 pt-10">
        <Text className="text-white text-4xl font-bold mb-8">Image Puzzle</Text>
        
        {!isPlaying ? (
          <View className="items-center w-full">
             <ImagePickerComponent imageUri={imageUri} setImageUri={setImageUri} />
             
             <Text className="text-gray-400 mt-8 mb-2 font-semibold">Select Grid Size</Text>
             <View className="flex-row items-center justify-center mb-8 gap-4">
               {[3, 4, 5, 6].map(size => (
                 <Pressable
                   key={size}
                   onPress={() => setGridSize(size)}
                   className={`w-14 h-14 rounded-full items-center justify-center border-2 ${gridSize === size ? 'border-blue-500 bg-blue-500/20' : 'border-gray-600 bg-gray-800'}`}
                 >
                   <Text className="text-white font-bold">{size}x{size}</Text>
                 </Pressable>
               ))}
             </View>

             <Pressable
               disabled={!imageUri}
               onPress={() => setIsPlaying(true)}
               className={`px-10 py-4 rounded-xl shadow-xl ${imageUri ? 'bg-green-500 active:bg-green-600' : 'bg-gray-700 opacity-50'}`}
             >
               <Text className="text-white font-bold text-xl uppercase tracking-widest">Start Game</Text>
             </Pressable>
          </View>
        ) : (
          <View className="flex-1 items-center justify-center w-full">
            {/* The Engine will be built here in the next step */}
            <Text className="text-white text-2xl font-bold mb-4">Game Board</Text>
            <Text className="text-gray-400">Grid: {gridSize}x{gridSize}</Text>
            
            <Pressable onPress={() => setIsPlaying(false)} className="mt-12 bg-red-500 px-8 py-3 rounded-xl">
              <Text className="text-white font-bold">Reselect Image</Text>
            </Pressable>
          </View>
        )}
        
        <StatusBar style="light" />
      </View>
    </GestureHandlerRootView>
  );
}
