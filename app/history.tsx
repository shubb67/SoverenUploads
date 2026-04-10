import React, { JSX } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
  Alert,
} from 'react-native';
import { useRecords } from '../context/Recordscontext';
import { VanRecord } from '../types/navigation';

export default function HistoryScreen(): JSX.Element {
  const { records, clearRecords } = useRecords();

  const handleClear = () => {
    Alert.alert('Clear history', 'Remove all saved records?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearRecords },
    ]);
  };

  const renderItem = ({ item }: { item: VanRecord }) => {
    return (
      <View style={styles.card}>
        <Image source={{ uri: item.photoUri }} style={styles.image} />
        <Text style={styles.title}>Van: {item.vanNumber}</Text>
        <Text style={styles.text}>Driver: {item.driverName}</Text>
        <Text style={styles.text}>Saved: {item.createdAt}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>History</Text>

      {records.length > 0 && (
        <Pressable style={styles.clearButton} onPress={handleClear}>
          <Text style={styles.clearButtonText}>Clear All</Text>
        </Pressable>
      )}

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No saved van records yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7fb',
    paddingTop: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e3e3e3',
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#ddd',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  text: {
    fontSize: 14,
    color: '#444',
    marginBottom: 3,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#666',
    fontSize: 16,
  },
  clearButton: {
    backgroundColor: '#111',
    marginHorizontal: 20,
    marginBottom: 14,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
});