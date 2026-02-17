import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as requestsApi from '../api/requests';
import type { EmergencyRequest } from '../api/types';

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleString();
  } catch {
    return s;
  }
}

export default function RequestsScreen({ navigation }: { navigation: any }) {
  const { token } = useAuth();
  const [list, setList] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    requestsApi.getMyRequests(token)
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My requests</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('NewRequest')}>
        <Text style={styles.buttonText}>New request</Text>
      </TouchableOpacity>
      {list.length === 0 ? (
        <Text style={styles.muted}>No requests yet.</Text>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.branch}>{item.branchAddress || item.branchId}</Text>
              <Text style={styles.status}>{item.status}</Text>
              <Text style={styles.desc}>{item.description}</Text>
              <Text style={styles.meta}>{item.serviceType} · {item.parkingOption}</Text>
              {item.eta ? <Text style={styles.eta}>ETA: {formatDate(item.eta)}</Text> : null}
              <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  error: { color: '#dc3545', marginBottom: 8 },
  button: { backgroundColor: '#0d6efd', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 16 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  muted: { color: '#666' },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  branch: { fontWeight: '600', fontSize: 16 },
  status: { color: '#0d6efd', fontSize: 14, marginTop: 4 },
  desc: { marginTop: 8 },
  meta: { color: '#666', fontSize: 14, marginTop: 4 },
  eta: { marginTop: 4, fontWeight: '600' },
  date: { marginTop: 4, fontSize: 12, color: '#999' },
});
