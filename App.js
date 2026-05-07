import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { store } from './src/store/store';
import ScheduleScreen from './src/screens/ScheduleScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <StatusBar style="auto" />
        <ScheduleScreen />
      </Provider>
    </SafeAreaProvider>
  );
}
