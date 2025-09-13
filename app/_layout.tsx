// app/_layout.tsx
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged, User } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { LogBox } from "react-native";
import { auth } from "../hooks/firebase.config";

// Ignore deprecation warnings
LogBox.ignoreLogs([
  '"shadow*" style props are deprecated',
  "props.pointerEvents is deprecated",
]);

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(tabs)';
    const isOnDetailsPage = segments[0] === 'details';
    const isOnLoginOrRegister = segments[0] === 'login' || segments[0] === 'register';
    
    console.log('User state:', user ? 'authenticated' : 'not authenticated');
    console.log('Current segments:', segments);

    if (user && !inAuthGroup && !isOnDetailsPage && !isOnLoginOrRegister) {
      // User is authenticated but not on tabs or details, redirect to tabs
      console.log('✅ User authenticated, redirecting to tabs');
      router.replace('/(tabs)');
    } else if (!user && (inAuthGroup || isOnDetailsPage)) {
      // User is not authenticated but on protected route, redirect to login
      console.log('❌ User not authenticated, redirecting to login');
      router.replace('/login');
    }
  }, [user, isLoading, segments]);

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ 
        headerShown: false,
      }}>
        <Stack.Screen 
          name="login" 
          options={{ 
            headerShown: false,
          }} 
        />
        <Stack.Screen 
          name="register" 
          options={{ 
            headerShown: false,
          }} 
        />
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            headerShown: false,
          }} 
        />
        <Stack.Screen 
          name="details/[imdbID]" 
          options={{ 
            headerShown: false,
          }} 
        />
      </Stack>
    </>
  );
}
