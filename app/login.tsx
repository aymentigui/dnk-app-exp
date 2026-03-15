import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../hooks/useAuth";
import { loginApi } from "../services/api";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  useEffect(() => {
    // Auto-fill si email/password sauvegardés
    (async () => {
      const savedEmail = await SecureStore.getItemAsync("email");
      const savedPassword = await SecureStore.getItemAsync("password");
      if (savedEmail) setEmail(savedEmail);
      if (savedPassword) setPassword(savedPassword);
    })();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await loginApi(email, password);
      const token = response.data?.token;
      if (token) {
        await login(token, email, password);
      } else {
        setError("فشل تسجيل الدخول. يرجى المحاولة مجدداً");
      }
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        "بيانات غير صحيحة. يرجى التحقق من البريد الإلكتروني وكلمة المرور";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={{ paddingTop: insets.top }}
      className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header vert */}
          <View className="bg-[#03904C] pt-16 pb-12 items-center rounded-b-3xl">
            <Text
              className="text-white text-4xl mb-2"
              style={{ fontFamily: "Tajawal-Bold" }}
            >
              الجامعية
            </Text>
            <Text
              className="text-green-100 text-base"
              style={{ fontFamily: "Tajawal-Regular" }}
            >
              نظام إدارة الحافلات
            </Text>
          </View>

          {/* Formulaire */}
          <View className="flex-1 px-6 pt-10">
            <Text
              className="text-gray-800 text-2xl mb-8 text-right"
              style={{ fontFamily: "Tajawal-Bold" }}
            >
              تسجيل الدخول
            </Text>

            {/* Email */}
            <View className="mb-4">
              <Text
                className="text-gray-600 text-sm mb-2 text-right"
                style={{ fontFamily: "Tajawal-Regular" }}
              >
                البريد الإلكتروني
              </Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-right text-gray-800"
                style={{ fontFamily: "Tajawal-Regular", textAlign: "right" }}
                placeholder="أدخل بريدك الإلكتروني"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password */}
            <View className="mb-6">
              <Text
                className="text-gray-600 text-sm mb-2 text-right"
                style={{ fontFamily: "Tajawal-Regular" }}
              >
                كلمة المرور
              </Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-right text-gray-800"
                style={{ fontFamily: "Tajawal-Regular", textAlign: "right" }}
                placeholder="أدخل كلمة المرور"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {/* Erreur */}
            {error !== "" && (
              <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                <Text
                  className="text-red-600 text-sm text-right"
                  style={{ fontFamily: "Tajawal-Regular" }}
                >
                  {error}
                </Text>
              </View>
            )}

            {/* Bouton connexion */}
            <TouchableOpacity
              className="bg-[#03904C] rounded-xl py-4 items-center shadow-sm"
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text
                  className="text-white text-lg"
                  style={{ fontFamily: "Tajawal-Bold" }}
                >
                  تسجيل الدخول
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
