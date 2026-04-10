import React, { JSX, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Image,
  Alert,
  TextInput,
} from 'react-native';
import {
  CameraView,
  CameraType,
  useCameraPermissions,
} from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, VanRecord } from '../types/navigation';
import { useRecords } from '../context/Recordscontext';

type Props = NativeStackScreenProps<RootStackParamList, 'Capture'>;

export default function CaptureScreen({ route, navigation }: Props): JSX.Element {
  const { driverName } = useLocalSearchParams<{ driverName: string }>();
  const { addRecord } = useRecords();

  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [vanNumber, setVanNumber] = useState<string>('');
  const [isTakingPhoto, setIsTakingPhoto] = useState<boolean>(false);

  const handleRequestPermission = async () => {
    const result = await requestPermission();

    if (!result.granted) {
      Alert.alert('Permission needed', 'Camera permission is required.');
    }
  };

  const handleTakePhoto = async () => {
    try {
      if (!cameraRef.current) {
        Alert.alert('Camera not ready', 'Please try again.');
        return;
      }

      setIsTakingPhoto(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
      });

      if (photo?.uri) {
        setPhotoUri(photo.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not take photo.');
      console.error(error);
    } finally {
      setIsTakingPhoto(false);
    }
  };

  const handleRetake = () => {
    setPhotoUri(null);
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const handleSaveRecord = () => {
    if (!photoUri) {
      Alert.alert('Missing photo', 'Take a photo first.');
      return;
    }

    if (!vanNumber.trim()) {
      Alert.alert('Missing van number', 'Enter van number.');
      return;
    }

    const newRecord: VanRecord = {
      id: Date.now().toString(),
      driverName,
      vanNumber: vanNumber.trim(),
      photoUri,
      createdAt: new Date().toLocaleString(),
    };

    addRecord(newRecord);
    setPhotoUri(null);
    setVanNumber('');
    router.push('/history');
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.infoText}>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Camera Access Needed</Text>
        <Text style={styles.infoText}>
          This app needs camera access so drivers can take daily van photos.
        </Text>

        <Pressable style={styles.button} onPress={handleRequestPermission}>
          <Text style={styles.buttonText}>Grant Camera Permission</Text>
        </Pressable>
      </View>
    );
  }

  if (photoUri) {
    return (
      <View style={styles.previewContainer}>
        <Text style={styles.title}>Photo Preview</Text>
        <Text style={styles.infoText}>Driver: {driverName}</Text>

        <Image source={{ uri: photoUri }} style={styles.previewImage} />

        <TextInput
          placeholder="Enter van number"
          value={vanNumber}
          onChangeText={setVanNumber}
          style={styles.input}
        />

        <Pressable style={styles.button} onPress={handleSaveRecord}>
          <Text style={styles.buttonText}>Save Record</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={handleRetake}>
          <Text style={styles.secondaryButtonText}>Retake Photo</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Capture Van Photo</Text>
      <Text style={styles.infoText}>Driver: {driverName}</Text>

      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
      />

      <View style={styles.actions}>
        <Pressable style={styles.smallButton} onPress={toggleCameraFacing}>
          <Text style={styles.buttonText}>Flip</Text>
        </Pressable>

        <Pressable
          style={styles.captureButton}
          onPress={handleTakePhoto}
          disabled={isTakingPhoto}
        >
          <Text style={styles.buttonText}>
            {isTakingPhoto ? 'Taking...' : 'Take Photo'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7fb',
    paddingTop: 20,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#f6f7fb',
    paddingTop: 20,
  },
  centered: {
    flex: 1,
    backgroundColor: '#f6f7fb',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  infoText: {
    fontSize: 15,
    color: '#555',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  camera: {
    flex: 1,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 12,
  },
  button: {
    backgroundColor: '#111',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 20,
  },
  secondaryButton: {
    backgroundColor: '#e9e9ee',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 20,
  },
  smallButton: {
    flex: 1,
    backgroundColor: '#444',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  captureButton: {
    flex: 2,
    backgroundColor: '#111',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#111',
    fontSize: 16,
    fontWeight: '600',
  },
  previewImage: {
    width: '90%',
    height: 320,
    borderRadius: 16,
    alignSelf: 'center',
    backgroundColor: '#ddd',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
});