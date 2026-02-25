import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import BranchesScreen from './src/screens/BranchesScreen';
import PackagesScreen from './src/screens/PackagesScreen';
import PricingScreen from './src/screens/PricingScreen';
import RequestsScreen from './src/screens/RequestsScreen';
import NewRequestScreen from './src/screens/NewRequestScreen';
import AdminRequestsScreen from './src/screens/AdminRequestsScreen';
import AdminRequestDetailScreen from './src/screens/AdminRequestDetailScreen';
import PackageSelectionScreen from './src/screens/PackageSelectionScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ClientTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Branches" component={BranchesScreen} />
      <Tab.Screen name="Packages" component={PackagesScreen} />
      <Tab.Screen name="Requests" component={RequestsScreen} />
    </Tab.Navigator>
  );
}

function MainStack() {
  const { token, user, loading, pendingPackageSelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!token) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login">
          {({ navigation }) => (
            <LoginScreen
              onSuccess={() => navigation.replace('Main')}
              onGoRegister={() => navigation.navigate('Register')}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Register">
          {({ navigation }) => (
            <RegisterScreen
              onSuccess={() => {
                // Do not navigate here. Auth state (token + pendingPackageSelection) updates
                // and MainStack re-renders, showing the authenticated stack with
                // initialRouteName='PackageSelection' so user lands on package selection.
              }}
              onGoLogin={() => navigation.navigate('Login')}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    );
  }

  if (user?.role === 'Admin') {
    return (
      <Stack.Navigator>
        <Stack.Screen name="AdminRequests" component={AdminRequestsScreen} options={{ title: 'Requests (Admin)' }} />
        <Stack.Screen name="AdminRequestDetail" component={AdminRequestDetailScreen} options={{ title: 'Request detail' }} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={pendingPackageSelection ? 'PackageSelection' : 'Main'}
    >
      <Stack.Screen name="PackageSelection" component={PackageSelectionScreen} options={{ title: 'Select package' }} />
      <Stack.Screen name="Main" component={ClientTabs} />
      <Stack.Screen name="Pricing" component={PricingScreen} options={{ headerShown: true, title: 'Pricing' }} />
      <Stack.Screen name="NewRequest" component={NewRequestScreen} options={{ headerShown: true, title: 'New request' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <MainStack />
        <StatusBar style="auto" />
      </NavigationContainer>
    </AuthProvider>
  );
}
