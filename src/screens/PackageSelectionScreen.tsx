import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as packagesApi from '../api/packages';
import * as pricingApi from '../api/pricing';
import type { Package } from '../api/types';

/** Demo packages shown when API returns fewer than 3 (for demo flow). */
const DEMO_PACKAGES: Package[] = [
  { id: 'demo-basic', name: 'Basic', description: 'Essential cleaning for small teams', priceMonthly: 99, sortOrder: 0 },
  { id: 'demo-standard', name: 'Standard', description: 'Best value for growing businesses', priceMonthly: 199, sortOrder: 1 },
  { id: 'demo-premium', name: 'Premium', description: 'Full support and priority service', priceMonthly: 349, sortOrder: 2 },
];

/**
 * Shown after successful registration (Submit registration → Yes).
 * User must select one of 3 packages, then confirm to go to the dashboard.
 * Later: logic based on branch count can recommend which package benefits the user most.
 */
export default function PackageSelectionScreen({ navigation }: { navigation: any }) {
  const { token, clearPendingPackageSelection } = useAuth();
  const [packages, setPackages] = useState<Package[]>([]);
  const [estimatedMonthly, setEstimatedMonthly] = useState<number | null>(null);
  const [branchCount, setBranchCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    Promise.all([packagesApi.getPackages(), pricingApi.getPricing(token)])
      .then(([pkgList, pricing]) => {
        const sorted = pkgList.sort((a, b) => a.sortOrder - b.sortOrder);
        // Demo: ensure we always show 3 packages; use API list or fallback to demo packages
        setPackages(sorted.length >= 3 ? sorted : DEMO_PACKAGES);
        setEstimatedMonthly(pricing.estimatedMonthly);
        setBranchCount(pricing.branchCount ?? 0);
      })
      .catch(() => {
        // Offline or API error: use demo packages and placeholder price
        setPackages(DEMO_PACKAGES);
        setEstimatedMonthly(null);
        setBranchCount(0);
      })
      .finally(() => setLoading(false));
  }, [token]);

  function handleConfirm() {
    if (!selectedPackageId) return;
    clearPendingPackageSelection();
    // TODO: When backend supports it, save selectedPackageId here
    navigation.replace('Main');
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const displayPackages = packages.length >= 3 ? packages : DEMO_PACKAGES;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Select your package</Text>
      <Text style={styles.subtitle}>
        Based on your registered branches{branchCount > 0 ? ` (${branchCount})` : ''}
        {estimatedMonthly != null ? ', your estimated monthly price is below.' : '.'}
      </Text>
      {estimatedMonthly != null && (
        <View style={styles.priceCard}>
          <Text style={styles.priceAmount}>${estimatedMonthly}/month</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Choose one package (required)</Text>
      {displayPackages.map((pkg) => (
        <TouchableOpacity
          key={pkg.id}
          style={[styles.packageCard, selectedPackageId === pkg.id && styles.packageCardSelected]}
          onPress={() => setSelectedPackageId(pkg.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.packageName}>{pkg.name}</Text>
          {pkg.description ? <Text style={styles.packageDesc}>{pkg.description}</Text> : null}
          <Text style={styles.packagePrice}>${pkg.priceMonthly}/month</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[styles.confirmBtn, !selectedPackageId && styles.confirmBtnDisabled]}
        onPress={handleConfirm}
        disabled={!selectedPackageId}
      >
        <Text style={styles.confirmBtnText}>
          {selectedPackageId ? 'Confirm and go to dashboard' : 'Select a package to continue'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { padding: 24, paddingBottom: 48 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 16 },
  priceCard: {
    backgroundColor: '#E8F0FE',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'center',
  },
  priceAmount: { fontSize: 22, fontWeight: '700', color: '#2B6AFF' },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  packageCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  packageCardSelected: { borderColor: '#2B6AFF', backgroundColor: '#F0F6FF' },
  packageName: { fontSize: 18, fontWeight: '600' },
  packageDesc: { color: '#666', marginTop: 4 },
  packagePrice: { marginTop: 8, fontWeight: '600', color: '#2B6AFF' },
  confirmBtn: {
    backgroundColor: '#2B6AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  confirmBtnDisabled: { backgroundColor: '#B0BEC5', opacity: 0.9 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
