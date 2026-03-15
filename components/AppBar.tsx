import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../hooks/useAuth";

interface AppBarProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export default function AppBar({
  title = "الجامعية",
  showBack,
  onBack,
}: AppBarProps) {
  const { logout } = useAuth();

  return (
    <View className="bg-[#03904C] pt-12 pb-4 px-4">
      <View className="flex-row items-center justify-between">
        {/* Bouton retour ou logout */}
        {showBack ? (
          <TouchableOpacity onPress={onBack} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={logout}
            className="flex-row items-center bg-white/20 rounded-lg px-3 py-2"
          >
            <Ionicons name="log-out-outline" size={18} color="white" />
            <Text
              className="text-white text-sm mr-1"
              style={{ fontFamily: "Tajawal-Regular" }}
            >
              خروج
            </Text>
          </TouchableOpacity>
        )}

        {/* Titre */}
        <Text
          className="text-white text-xl"
          style={{ fontFamily: "Tajawal-Bold" }}
        >
          {title}
        </Text>

        {/* Spacer */}
        <View className="w-16" />
      </View>
    </View>
  );
}
