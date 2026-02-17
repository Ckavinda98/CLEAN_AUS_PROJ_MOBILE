import { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Button } from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as adminApi from '../api/admin';
import type { EmergencyRequest } from '../api/types';

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleString();
  } catch {
    return s;
  }
}

export default function AdminRequestsScreen({ navigation }: { navigation: any }) {
  const { token, logout } = useAuth();
  const [list, setList] = useState<EmergencyRequest[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => <Button title="Logout" onPress={() => logout()} />,
    });
  }, [navigation, logout]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    adminApi.getAdminRequests(token, statusFilter || undefined)
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed'))
      .finally(() => setLoading(false));
  }, [token, statusFilter]);

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request management (Admin)</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('AdminRequestDetail', { id: item.id })}
          >
            <Text style={styles.branch}>{item.branchAddress || item.branchId}</Text>
            <Text style={styles.status}>{item.status}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
            <Text style={styles.link}>View / Set ETA / Complete →</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  error: { color: '#dc3545', marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  branch: { fontWeight: '600', fontSize: 16 },
  status: { color: '#0d6efd', fontSize: 14, marginTop: 4 },
  desc: { marginTop: 8 },
  date: { marginTop: 4, fontSize: 12, color: '#999' },
  link: { marginTop: 8, color: '#0d6efd' },
});
