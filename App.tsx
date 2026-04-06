import React, { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Pressable, Modal, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ImagePickerComponent from './components/ImagePicker';
import PuzzleEngine from './components/PuzzleEngine';
import './global.css';

export default function App() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [gridSize, setGridSize] = useState(3);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 items-center justify-start bg-slate-950 pt-16 w-full relative">
        <Text className="text-cyan-400 text-4xl font-black mb-6 tracking-widest uppercase shadow-lg">
          JIGSAW
        </Text>
        
        {isPlaying && (
          <Pressable 
            onPress={() => setShowPreview(true)}
            className="absolute top-14 right-6 z-50 bg-slate-800 p-3 rounded-full border-2 border-cyan-400 shadow-xl"
            style={{ elevation: 10 }}
          >
             <Ionicons name="eye" size={26} color="#22d3ee" />
          </Pressable>
        )}

        <Modal visible={showPreview} transparent={true} animationType="fade">
          <View className="flex-1 bg-slate-950/95 items-center justify-center p-4">
            <Text className="text-cyan-400 text-2xl font-black mb-6 tracking-widest uppercase">Target Image</Text>
            <Image source={{ uri: imageUri || '' }} className="w-80 h-80 rounded-2xl border-4 border-cyan-500" />
            <Pressable onPress={() => setShowPreview(false)} className="mt-10 bg-cyan-500 px-10 py-4 rounded-full active:bg-cyan-400">
              <Text className="text-slate-950 font-black text-lg uppercase tracking-wider">Close</Text>
            </Pressable>
          </View>
        </Modal>

        {!isPlaying ? (
          <View className="items-center w-full mt-6">
             <ImagePickerComponent imageUri={imageUri} setImageUri={setImageUri} />
             
             <Text className="text-cyan-300 mt-12 mb-4 font-bold text-lg uppercase tracking-widest">Select Grid Size</Text>
             <View className="flex-row flex-wrap items-center justify-center mb-10 gap-4 px-4">
               {[3, 4, 5, 6, 7, 8, 9, 10].map(size => (
                 <Pressable
                   key={size}
                   onPress={() => setGridSize(size)}
                   className={`w-14 h-14 rounded-full items-center justify-center border-2 ${
                     gridSize === size 
                       ? 'border-cyan-400 bg-cyan-400/20' 
                       : 'border-slate-700 bg-slate-800'
                   }`}
                   style={gridSize === size ? { elevation: 8 } : {}}
                 >
                   <Text className={`font-bold ${gridSize === size ? 'text-cyan-400' : 'text-slate-400'}`}>{size}x{size}</Text>
                 </Pressable>
               ))}
             </View>

             <Pressable
               disabled={!imageUri}
               onPress={() => setIsPlaying(true)}
               className={`px-12 py-5 rounded-full ${
                 imageUri 
                   ? 'bg-rose-500 active:bg-rose-400' 
                   : 'bg-slate-800 opacity-50'
               }`}
               style={imageUri ? { elevation: 12 } : {}}
             >
               <Text className={`${imageUri ? 'text-white' : 'text-slate-500'} font-black text-xl uppercase tracking-widest`}>
                 Start Game
               </Text>
             </Pressable>
          </View>
        ) : (
          <View className="flex-1 items-center w-full relative">
            <PuzzleEngine imageUri={imageUri!} gridSize={gridSize} />
            
            <Pressable 
               onPress={() => setIsPlaying(false)} 
               className="absolute bottom-10 bg-rose-500 px-10 py-4 rounded-full z-50 active:bg-rose-400"
               style={{ elevation: 12 }}
            >
              <Text className="text-white font-black text-lg tracking-widest uppercase">Restart</Text>
            </Pressable>
          </View>
        )}
        
        <StatusBar style="light" />
      </View>
    </GestureHandlerRootView>
  );
}
