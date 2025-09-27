import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { ErrorBoundary } from './src/utils';
import { LaunchListScreen } from './src/screens/LaunchListScreen';
import { LaunchDetailsScreen } from './src/screens/LaunchDetailsScreen';
import { Launch } from './src/types/spacex';

export type RootStackParamList = {
  LaunchList: undefined;
  LaunchDetails: { launch: Launch };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <ErrorBoundary>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor="#FFFFFF" />
        <Stack.Navigator
          initialRouteName="LaunchList"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#FFFFFF',
            },
            headerTintColor: '#000',
            headerTitleStyle: {
              fontWeight: '600',
            },
          }}
        >
          <Stack.Screen
            name="LaunchList"
            component={LaunchListScreen}
            options={{
              title: 'SpaceX Launches',
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="LaunchDetails"
            component={LaunchDetailsScreen}
            options={{
              title: 'Launch Details',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ErrorBoundary>
  );
}
