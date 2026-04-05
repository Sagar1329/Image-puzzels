import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

interface Props {
  imageUri: string | null;
  setImageUri: (uri: string) => void;
}

export default function ImagePickerComponent({ imageUri, setImageUri }: Props) {
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1], // crucial for our square slices
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  return (
    <View className="items-center justify-center p-4">
      {imageUri ? (
        <Image source={{ uri: imageUri }} className="w-64 h-64 rounded-xl border border-gray-600 mb-4" />
      ) : (
        <View className="w-64 h-64 rounded-xl border-2 border-dashed border-gray-600 items-center justify-center mb-4 bg-gray-800">
          <Text className="text-gray-400 font-bold">No Image Selected</Text>
          <Text className="text-gray-500 text-sm mt-2">Will be cropped to 1:1</Text>
        </View>
      )}
      <Pressable 
        onPress={pickImage}
        className="bg-accent px-6 py-3 rounded-full shadow-lg active:bg-blue-700 bg-blue-600"
      >
        <Text className="text-white font-bold text-lg">{imageUri ? 'Change Image' : 'Pick an Image'}</Text>
      </Pressable>
    </View>
  );
}
