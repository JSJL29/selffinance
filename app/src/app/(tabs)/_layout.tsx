import { Tabs } from 'expo-router';
import { useTheme } from '@/lib/theme';
import { TabBar } from '@/components/TabBar';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: t.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Comptes' }} />
      <Tabs.Screen name="patrimoine" options={{ title: 'Patrimoine' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transactions' }} />
    </Tabs>
  );
}
