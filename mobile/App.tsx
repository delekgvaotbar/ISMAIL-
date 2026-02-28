/**
 * NaqabEdu AI — Mobile App Entry Point
 * Expo (React Native) — iOS & Android
 * Meta-like simple navigation
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { I18nManager } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import SchoolsScreen from './src/screens/SchoolsScreen';
import PredictScreen from './src/screens/PredictScreen';
import { COLORS } from './src/theme';
import { useI18n } from './src/hooks/useI18n';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function SchoolsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SchoolsList" component={SchoolsScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { t, lang } = useI18n();
  const isRTL = lang === 'ar' || lang === 'he';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, string> = {
            Home: focused ? 'home' : 'home-outline',
            Schools: focused ? 'school' : 'school-outline',
            Predict: focused ? 'flash' : 'flash-outline',
            Reports: focused ? 'bar-chart' : 'bar-chart-outline',
            Settings: focused ? 'settings' : 'settings-outline',
          };
          return <Ionicons name={icons[route.name] as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary2,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.bg2,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        headerStyle: { backgroundColor: COLORS.bg2, borderBottomColor: COLORS.border, borderBottomWidth: 1 },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        headerTitleAlign: 'center'
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t('home'), headerTitle: '🎓 NaqabEdu AI' }} />
      <Tab.Screen name="Schools" component={SchoolsStack} options={{ title: t('schools'), headerTitle: t('all_schools') }} />
      <Tab.Screen name="Predict" component={PredictScreen} options={{ title: t('predict'), headerTitle: `🤖 ${t('ai_analysis')}` }} />
      <Tab.Screen name="Reports" component={ReportsPlaceholder} options={{ title: t('reports') }} />
      <Tab.Screen name="Settings" component={SettingsPlaceholder} options={{ title: t('settings') }} />
    </Tab.Navigator>
  );
}

// Placeholder screens
function ReportsPlaceholder() {
  return null; // Full implementation in reports screen file
}
function SettingsPlaceholder() {
  return null; // Full implementation in settings screen file
}

export default function App() {
  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: COLORS.primary,
          background: COLORS.bg,
          card: COLORS.bg2,
          text: COLORS.text,
          border: COLORS.border,
          notification: COLORS.danger
        }
      }}
    >
      <StatusBar style="light" />
      <MainTabs />
    </NavigationContainer>
  );
}
