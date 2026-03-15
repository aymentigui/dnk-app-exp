import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      initialRouteName="bus"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#03904C",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E5E7EB",
          borderTopWidth: 1,
          height: 80 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontFamily: "Tajawal-Regular",
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="regions"
        options={{
          title: "المناطق",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map-outline" size={size} color={color} />
          ),
          href: "/(admin)/(tabs)/regions",
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          title: "الاحصائيات",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart" size={size} color={color} />
          ),
          href: "/(admin)/(tabs)/statistics",
        }}
      />
      <Tabs.Screen
        name="bus"
        options={{
          title: "الحافلات",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bus-outline" size={size} color={color} />
          ),
          href: "/(admin)/(tabs)/bus",
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "الحظيرة",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
          href: "/(admin)",
        }}
      />

    </Tabs>
  );
}
