import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as branchesApi from '../api/branches';
import type { Branch } from '../api/types';

export default function BranchesScreen() {
  const { token } = useAuth();
  const [list, setList] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [address, setAddress] = useState('');
  const [subType, setSubType] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    if (!token) return;
    setLoading(true);
    branchesApi.getBranches(token)
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed'))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function handleCreate() {
    if (!token) return;
    setError('');
    setSaving(true);
    try {
      await branchesApi.createBranch(token, { address, subType: subType || undefined });
      setAddress('');
      setSubType('');
      setShowForm(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!token) return;
    Alert.alert('Delete', 'Delete this branch?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          branchesApi.deleteBranch(token, id).then(load).catch((e) => setError(e instanceof Error ? e.message : 'Failed')),
      },
    ]);
  }

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Branches</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!showForm ? (
        <TouchableOpacity style={styles.button} onPress={() => setShowForm(true)}>
          <Text style={styles.buttonText}>Add branch</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.card}>
          <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
          <TextInput style={styles.input} placeholder="Sub-type (optional)" value={subType} onChangeText={setSubType} />
          <TouchableOpacity style={styles.button} onPress={handleCreate} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={() => { setShowForm(false); setAddress(''); setSubType(''); }}>
            <Text style={styles.buttonTextSecondary}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.branchAddress}>{item.address}</Text>
            {item.subType ? <Text style={styles.subType}>{item.subType}</Text> : null}
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>
          </View>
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
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: '#0d6efd', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  buttonSecondary: { padding: 14, alignItems: 'center', marginBottom: 8 },
  buttonTextSecondary: { color: '#6c757d', fontSize: 16 },
  list: { marginTop: 16 },
  branchAddress: { fontWeight: '600', fontSize: 16 },
  subType: { color: '#666', marginTop: 4 },
  deleteBtn: { marginTop: 8 },
  deleteBtnText: { color: '#dc3545', fontSize: 14 },
});
