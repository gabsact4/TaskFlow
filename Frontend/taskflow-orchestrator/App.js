import React, { useEffect } from 'react';
import { NativeModules, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { useApp } from './src/context/AppContext';
import Navigation from './src/navigation';

function AppContent() {
  const { appearance, tasks, user } = useApp();
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const openTasks = user ? tasks.filter((task) => task.status !== 'done').slice(0, 3) : [];
    NativeModules.TaskFlowWidget?.updateTasks(openTasks.map(({ title, dueDate }) => ({ title, dueDate: dueDate || '' })));
  }, [tasks, user]);
  return <><StatusBar style={appearance.mode === 'dark' ? 'light' : 'dark'} /><Navigation /></>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </SafeAreaProvider>
  );
}
