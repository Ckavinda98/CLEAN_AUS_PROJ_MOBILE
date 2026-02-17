import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as adminApi from '../api/admin';

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleString();
  } catch {
    return s;
  }
}

export default function AdminRequestDetailScreen({ route, navigation }: { route: any; navigation: any }) {
  const { id } = route.params;
  const { token } = useAuth();
  const [request, setRequest] = useState<Awaited<ReturnType<typeof adminApi.getAdminRequest>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [etaInput, setEtaInput] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!token || !id) return;
    adminApi.getAdminRequest(token, id)
      .then(setRequest)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed'))
      .finally(() => setLoading(false));
  }, [token, id]);

  async function handleSetEta() {
    if (!token || !id) return;
    setUpdating(true);
    setError('');
    try {
      const eta = etaInput ? new Date(etaInput).toISOString() : null;
      await adminApi.updateEta(token, id, eta);
      const updated = await adminApi.getAdminRequest(token, id);
      setRequest(updated);
      setEtaInput('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setUpdating(false);
    }
  }

  async function handleComplete() {
    if (!token || !id) return;
    Alert.alert(
      'Complete',
      'Mark this request as completed? Client will receive an email.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setUpdating(true);
            try {
              await adminApi.completeRequest(token, id);
              navigation.goBack();
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Failed');
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  }

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  if (!request) return <Text style={styles.error}>Request not found.</Text>;

  return (
    <ScrollView style={styles.scroll}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Request detail</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.card}>
          <Text><Text style={styles.label}>Branch:</Text> {request.branchAddress || request.branchId}</Text>
          <Text><Text style={styles.label}>Status:</Text> {request.status}</Text>
          <Text><Text style={styles.label}>Description:</Text> {request.description}</Text>
          <Text><Text style={styles.label}>Service:</Text> {request.serviceType}</Text>
          <Text><Text style={styles.label}>Parking:</Text> {request.parkingOption}</Text>
          <Text><Text style={styles.label}>Created:</Text> {formatDate(request.createdAt)}</Text>
          {request.eta && <Text><Text style={styles.label}>ETA:</Text> {formatDate(request.eta)}</Text>}
        </View>
        {request.status !== 'Completed' && (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Set ETA</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DDTHH:mm"
                value={etaInput}
                onChangeText={setEtaInput}
              />
              <TouchableOpacity style={styles.button} onPress={handleSetEta} disabled={updating}>
                {updating ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Update ETA</Text>}
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.button} onPress={handleComplete} disabled={updating}>
              <Text style={styles.buttonText}>Mark as completed</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { padding: 24, paddingBottom: 48 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backBtn: { marginBottom: 16 },
  backBtnText: { color: '#0d6efd', fontSize: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  error: { color: '#dc3545', marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  label: { fontWeight: '600' },
  sectionTitle: { fontWeight: '600', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: '#0d6efd', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
