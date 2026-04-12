import React, { JSX, useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { DrawerToggleButton } from '@react-navigation/drawer';
import { useNavigation } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { auth } from '../../lib/firebase';
import { getUserProfile, saveUserProfile } from '../../lib/profile';
import { getPresignedUploadUrl, getPresignedDownloadUrl, uploadFileToS3 } 
from '../../lib/s3';

export default function ProfileScreen(): JSX.Element {
  const navigation = useNavigation();
  const user = auth.currentUser;

  const [displayName, setDisplayName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [photoKey, setPhotoKey] = useState<string>('');
  const [photoURL, setPhotoURL] = useState<string>('');
  const [selectedLocalImage, setSelectedLocalImage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => <DrawerToggleButton tintColor="#151717" />,
      title: 'Profile',
    });
  }, [navigation]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        if (!user) {
          setLoading(false);
          return;
        }

        const profile = await getUserProfile(user.uid);

        const finalDisplayName = profile?.displayName || user.displayName || '';
        const finalPhone = profile?.phone || '';
        const finalPhotoKey = profile?.photoKey || '';

        setDisplayName(finalDisplayName);
        setPhone(finalPhone);
        setPhotoKey(finalPhotoKey);

        if (finalPhotoKey) {
          const { downloadUrl } = await getPresignedDownloadUrl(finalPhotoKey);
          setPhotoURL(downloadUrl);
        } else if (user.photoURL) {
          setPhotoURL(user.photoURL);
        }
      } catch (error: any) {
        Alert.alert('Error', error?.message || 'Could not load profile.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const initials = useMemo(() => {
    if (displayName.trim()) {
      return displayName.trim().charAt(0).toUpperCase();
    }

    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }

    return 'U';
  }, [displayName, user?.email]);

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permission needed', 'Allow photo library access to choose a profile photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const localUri = result.assets[0].uri;
        setSelectedLocalImage(localUri);
        setPhotoURL(localUri);
      }
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Could not pick image.');
    }
  };

  const handleSaveProfile = async () => {
    try {
      if (!user) {
        Alert.alert('Error', 'No signed-in user found.');
        return;
      }

      if (!displayName.trim()) {
        Alert.alert('Missing name', 'Please enter your full name.');
        return;
      }

      setSaving(true);

      let finalPhotoKey = photoKey;

      if (selectedLocalImage) {
        const fileName = `avatar-${Date.now()}.jpg`;
        const contentType = 'image/jpeg';

        const { uploadUrl, key } = await getPresignedUploadUrl({
          fileName,
          contentType,
          userId: user.uid,
        });

        await uploadFileToS3(uploadUrl, selectedLocalImage, contentType);
        finalPhotoKey = key;
      }

      await saveUserProfile({
        uid: user.uid,
        email: user.email || '',
        displayName: displayName.trim(),
        phone: phone.trim(),
        photoKey: finalPhotoKey,
      });

      setPhotoKey(finalPhotoKey);
      setSelectedLocalImage('');

      if (finalPhotoKey) {
        const { downloadUrl } = await getPresignedDownloadUrl(finalPhotoKey);
        setPhotoURL(downloadUrl);
      }

      Alert.alert('Success', 'Profile updated successfully.');
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Pressable style={styles.avatarWrapper} onPress={handlePickImage}>
            {photoURL ? (
              <Image source={{ uri: photoURL }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            )}
          </Pressable>

          <Text style={styles.changePhotoText}>Tap to change profile photo</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Enter your full name"
              placeholderTextColor="#999"
              style={styles.input}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={user?.email || ''}
              editable={false}
              style={[styles.input, styles.disabledInput]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>User ID</Text>
            <Text style={styles.infoValue}>{user?.uid || 'N/A'}</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Email Verified</Text>
            <Text style={styles.infoValue}>{user?.emailVerified ? 'Yes' : 'No'}</Text>
          </View>

          <Pressable
            style={[styles.saveButton, saving && styles.disabledButton]}
            onPress={handleSaveProfile}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Save Profile'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f4f6fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#555',
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 4,
  },
  avatarWrapper: {
    alignSelf: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#2d79f3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarText: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '700',
  },
  changePhotoText: {
    textAlign: 'center',
    color: '#2d79f3',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 22,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    color: '#151717',
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#ecedec',
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    color: '#151717',
  },
  disabledInput: {
    backgroundColor: '#f3f4f6',
    color: '#888',
  },
  infoBox: {
    backgroundColor: '#f8f9fc',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#777',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: '#151717',
    fontWeight: '600',
  },
  saveButton: {
    marginTop: 10,
    backgroundColor: '#151717',
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
});