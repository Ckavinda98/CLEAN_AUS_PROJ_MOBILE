import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as branchesApi from '../api/branches';
import * as requestsApi from '../api/requests';
import type { Branch } from '../api/types';

const SERVICE_TYPES = ['Deep Clean', 'Emergency Clean', 'General Clean', 'Other'];
const PARKING_OPTIONS = ['Street', 'Driveway', 'Parking Lot', 'None'];

export default function NewRequestScreen({ navigation }: { navigation: any }) {
  const { token } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchId, setBranchId] = useState('');
  const [description, setDescription] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [parkingOption, setParkingOption] = useState(PARKING_OPTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    branchesApi.getBranches(token).then((data) => {
      const active = data.filter((b) => b.isActive);
      setBranches(active);
      if (active.length > 0 && !branchId) setBranchId(active[0].id);
    });
  }, [token]);

  async function handleSubmit() {
    if (!token) return;
    setError('');
    setLoading(true);
    try {
      await requestsApi.createRequest(token, {
        branchId,
        description,
        serviceType,
        parkingOption,
      });
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>New emergency request</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.label}>Branch</Text>
        <View style={styles.pickerRow}>
          {branches.map((b) => (
            <TouchableOpacity
              key={b.id}
              style={[styles.chip, branchId === b.id && styles.chipSelected]}
              onPress={() => setBranchId(b.id)}
            >
              <Text style={[styles.chipText, branchId === b.id && styles.chipTextSelected]}>{b.address}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe the issue..."
          multiline
          numberOfLines={4}
        />
        <Text style={styles.label}>Service type</Text>
        <View style={styles.pickerRow}>
          {SERVICE_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.chip, serviceType === t && styles.chipSelected]}
              onPress={() => setServiceType(t)}
            >
              <Text style={[styles.chipText, serviceType === t && styles.chipTextSelected]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.label}>Parking</Text>
        <View style={styles.pickerRow}>
          {PARKING_OPTIONS.map((o) => (
            <TouchableOpacity
              key={o}
              style={[styles.chip, parkingOption === o && styles.chipSelected]}
              onPress={() => setParkingOption(o)}
            >
              <Text style={[styles.chipText, parkingOption === o && styles.chipTextSelected]}>{o}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit request</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  error: { color: '#dc3545', marginBottom: 8 },
  label: { fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16, gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f0f0f0' },
  chipSelected: { backgroundColor: '#0d6efd' },
  chipText: { fontSize: 14 },
  chipTextSelected: { color: '#fff' },
  button: { backgroundColor: '#0d6efd', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
