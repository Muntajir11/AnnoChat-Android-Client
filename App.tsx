import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform, StatusBar, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerForegroundNotificationHandler } from './src/notifications/notificationHandler';
import { SETTINGS_KEYS } from './src/lib/settings';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { TextChatScreen } from './src/screens/TextChatScreen';
import { VideoChatScreen } from './src/screens/video/VideoChatScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { colors } from './src/ui/theme';

const Stack = createStackNavigator();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: { ...DefaultTheme.colors, background: colors.sea, card: colors.sea, text: colors.white, border: colors.line },
};

async function requestNotificationPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }
}

const App = () => {
  // null while we read storage; true once the person has confirmed they're 18+ and seen the rules.
  const [welcomed, setWelcomed] = useState<boolean | null>(null);

  useEffect(() => {
    void AsyncStorage.getItem(SETTINGS_KEYS.age).then((v) => setWelcomed(v === '1'));
    return registerForegroundNotificationHandler();
  }, []);

  const finishWelcome = async () => {
    await AsyncStorage.multiSet([
      [SETTINGS_KEYS.age, '1'],
      ['hasLaunched', 'true'],
    ]);
    setWelcomed(true);
    void requestNotificationPermission();
  };

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        {welcomed === false && <WelcomeScreen onDone={() => void finishWelcome()} />}
        {welcomed && (
          <NavigationContainer theme={navTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false, cardStyle: { backgroundColor: colors.sea } }}>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="TextChat" component={TextChatScreen} />
              <Stack.Screen name="VideoChat" component={VideoChatScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        )}
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.sea } });

export default App;
