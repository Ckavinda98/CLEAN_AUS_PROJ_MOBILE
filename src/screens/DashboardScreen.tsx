import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen({ navigation }: { navigation: any }) {
  const { user, logout } = useAuth();
  const root = navigation.getParent?.();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.welcome}>Welcome, {user?.contactName || user?.email}</Text>
      {user?.role === 'Admin' ? (
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('AdminRequests')}
        >
          <Text style={styles.cardTitle}>Manage requests</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick links</Text>
          <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Branches')}>
            <Text style={styles.linkText}>Branches</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.link} onPress={() => root?.navigate('Pricing')}>
            <Text style={styles.linkText}>Pricing</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Packages')}>
            <Text style={styles.linkText}>Packages</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Requests')}>
            <Text style={styles.linkText}>My requests</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.link} onPress={() => root?.navigate('NewRequest')}>
            <Text style={styles.linkText}>New emergency request</Text>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity style={styles.logoutBtn} onPress={() => logout()}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  welcome: { color: '#666', marginBottom: 24 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  link: { paddingVertical: 8 },
  linkText: { fontSize: 16, color: '#0d6efd' },
  logoutBtn: { marginTop: 24, padding: 12 },
  logoutText: { color: '#6c757d', fontSize: 14 },
});
