import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as pricingApi from '../api/pricing';

export default function PricingScreen() {
  const { token } = useAuth();
  const [branchCount, setBranchCount] = useState(0);
  const [estimatedMonthly, setEstimatedMonthly] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    pricingApi.getPricing(token)
      .then((p) => {
        setBranchCount(p.branchCount);
        setEstimatedMonthly(p.estimatedMonthly);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pricing</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.card}>
        <Text><Text style={styles.label}>Active branches:</Text> {branchCount}</Text>
        {estimatedMonthly != null && <Text style={styles.price}>Estimated monthly: ${estimatedMonthly} USD</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  error: { color: '#dc3545', marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  label: { fontWeight: '600' },
  price: { marginTop: 8, fontWeight: '600' },
});
