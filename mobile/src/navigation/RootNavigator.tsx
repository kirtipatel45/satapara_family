import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { HomeScreen } from '../screens/HomeScreen';
import { FamiliesScreen } from '../screens/FamiliesScreen';
import { FamilyDetailScreen } from '../screens/FamilyDetailScreen';
import { DirectoryHubScreen } from '../screens/DirectoryHubScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { COLORS } from '../theme/colors';
import type { RootState } from '../store';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: COLORS.maroon },
        headerTintColor: '#FFFDF9',
        headerTitleStyle: { fontWeight: '800' },
        tabBarActiveTintColor: COLORS.maroon,
        tabBarInactiveTintColor: darkMode ? '#B8A8A0' : '#8E7A74',
        tabBarStyle: {
          backgroundColor: darkMode ? COLORS.darkSurface : COLORS.surface,
          borderTopColor: darkMode ? COLORS.darkBorder : COLORS.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: 'home',
            Families: 'people',
            Directory: 'grid',
            Profile: 'person-circle',
          };
          return <Ionicons name={map[route.name] || 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: lang === 'gu' ? 'મુખપૃષ્ઠ' : 'Home', headerShown: false }} />
      <Tab.Screen name="Families" component={FamiliesScreen} options={{ title: lang === 'gu' ? 'પરિવાર' : 'Families' }} />
      <Tab.Screen name="Directory" component={DirectoryHubScreen} options={{ title: lang === 'gu' ? 'સમાજ' : 'Directory' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: lang === 'gu' ? 'પ્રોફાઇલ' : 'Profile' }} />
    </Tab.Navigator>
  );
}

export const RootNavigator: React.FC = () => (
  <NavigationContainer>
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.maroon },
        headerTintColor: '#FFFDF9',
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <Stack.Screen name="MainTabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="FamilyDetail" component={FamilyDetailScreen} options={{ title: 'Family Details' }} />
    </Stack.Navigator>
  </NavigationContainer>
);
