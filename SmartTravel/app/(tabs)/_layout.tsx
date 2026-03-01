import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Hides the top header
        tabBarStyle: { display: 'none' }, // THIS IS THE FIX: Completely hides Expo's default bottom menu
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Health',
        }}
      />
    </Tabs>
  );
}