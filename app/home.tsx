import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

export default function HomeScreen() {
  const { driverName } = useLocalSearchParams<{ driverName: string }>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {driverName}</Text>

      <Pressable
        style={styles.button}
        onPress={() =>
          router.push({
            pathname: '/capture',
            params: { driverName },
          })
        }
      >
        <Text style={styles.buttonText}>Take Van Photo</Text>
      </Pressable>

      <Pressable style={styles.buttonSecondary} onPress={() => router.push('/history')}>
        <Text style={styles.buttonSecondaryText}>View History</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f6f7fb',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#111',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonSecondary: {
    backgroundColor: '#e9e9ee',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonSecondaryText: {
    color: '#111',
    fontWeight: '600',
    fontSize: 16,
  },
});