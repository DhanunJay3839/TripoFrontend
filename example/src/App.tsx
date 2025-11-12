import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Dimensions,
  Button,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import type { Asset } from 'react-native-image-picker';
import { ThreeDView } from 'react-native-3d-view';

const { width, height } = Dimensions.get('window');

// ⚠️ Use HTTP ngrok URL, not HTTPS (to avoid SSL issues on Android)
const BASE_URL = 'https://a24dff049590.ngrok-free.app';  // replace with your current ngrok link

const App: React.FC = () => {
  const [selectedImages, setSelectedImages] = useState<Asset[]>([]);
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetch(`${BASE_URL}/`)
      .then(res => console.log('✅ Backend reachable:', res.status))
      .catch(err => console.log('❌ Backend unreachable:', err));
  }, []);

  // Pick images from gallery
  const pickImages = () => {
    launchImageLibrary(
      { mediaType: 'photo', selectionLimit: 0 },
      response => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          Alert.alert('Error', response.errorMessage);
          return;
        }
        if (response.assets?.length) {
          const valid = response.assets.filter(img => !img.fileSize || img.fileSize < 8 * 1024 * 1024); // 8MB limit
          if (valid.length < response.assets.length) {
            Alert.alert('⚠️ Skipped large files', 'Some images >8MB were ignored.');
          }
          setSelectedImages(valid);
          Alert.alert('✅ Selected', `${valid.length} image(s) chosen`);
        }
      }
    );
  };

  // Upload & generate model
  const generateModel = async () => {
    if (!selectedImages.length) {
      Alert.alert('No images', 'Please select images first.');
      return;
    }

    setLoading(true);
    setModelUrl(null);

    const formData = new FormData();
    selectedImages.forEach((img, index) => {
      if (img.uri) {
        const uri = img.uri.startsWith('file://') ? img.uri : 'file://' + img.uri;
        formData.append('files', {
          uri,
          name: img.fileName || `image_${index}.jpg`,
          type: img.type || 'image/jpeg',
        } as any);
      }
    });

    try {
      const response = await fetch(`${BASE_URL}/generate-3d-model`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const data = await response.json();
      console.log('Backend response:', data);

      if (data.status === 'success' && data.file_urls?.length) {
        setModelUrl(data.file_urls[0]);
      } else {
        Alert.alert('Model generation failed', data.message || 'Unknown error');
      }

    } catch (error: any) {
      // 🔥 Enhanced error logging
      console.error('Upload failed:', JSON.stringify(error, null, 2));
      Alert.alert('Error', JSON.stringify(error, null, 2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>3D Model Viewer</Text>

      {!modelUrl ? (
        <>
          <Button title="📁 Pick Images" onPress={pickImages} />
          <View style={{ height: 10 }} />
          <Button title="🚀 Generate 3D Model" onPress={generateModel} />
          {loading && <ActivityIndicator size="large" color="#1B5E20" style={{ marginTop: 20 }} />}
        </>
      ) : (
        <ThreeDView
          url={modelUrl}
          color="#ECEFF1"
          duration={10}
          loadingColor="#1B5E20"
          style={styles.box}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
 
  container: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
  width: width * 1.5,
  height: height * 1.5,
  borderRadius: 2,
  overflow: 'hidden',
  backgroundColor: '#ECEFF1',
  transform: [{ scale: 2 }]},

  title: { fontSize: 22, fontWeight: 'bold', color: 'black', marginBottom: 20 },
  
});

export default App;
