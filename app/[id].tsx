import AppBar from "@/components/AppBar";
import { fetchBusClockings, fetchBusDetails } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    BackHandler,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { WebView } from "react-native-webview";

interface BusDetail {
    id: number;
    matricule: string;
    model: string;
    brand: string;
    year: number;
    position?: { lat: number; lng: number } | null;
    clockings?: Clocking[];
}

interface Clocking {
    created_at: string;
    conducteur: string;
    status: string;
    region?: string;
    park?: string;
}

export default function BusDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [bus, setBus] = useState<BusDetail | null>(null);
    const [clockings, setClockings] = useState<Clocking[]>([]);
    const [loading, setLoading] = useState(true);
    const [clockingsLoading, setClockingsLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const formatDate = (date: Date) => date.toISOString().split("T")[0]; // YYYY-MM-DD

    const formatDisplayDate = (date: Date) =>
        date.toLocaleDateString("ar-DZ", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

    useEffect(() => {
        loadBusDetails();
    }, []);

    useEffect(() => {
        const backAction = () => {
            router.back(); // الصفحة لي حاب ترجع لها
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, []);

    useEffect(() => {
        if (bus) loadClockings();
    }, [selectedDate]);

    const loadBusDetails = async () => {
        try {
            setLoading(true);
            const res = await fetchBusDetails(id!);
            setBus(res.data.data);
            setClockings(res.data.data.clockings);
        } catch {
            setError("تعذّر تحميل بيانات الحافلة");
        } finally {
            setLoading(false);
        }
    };

    const loadClockings = async () => {
        try {
            setClockingsLoading(true);
            const res = await fetchBusClockings(id!, formatDate(selectedDate));
            setClockings(res.data.data || []);
        } catch {
            setClockings([]);
        } finally {
            setClockingsLoading(false);
        }
    };

    const mapHtml = (lat: number, lng: number) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>html, body, #map { height: 100%; margin: 0; padding: 0; }</style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const map = L.map('map').setView([${lat}, ${lng}], 14);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(map);
        L.marker([${lat}, ${lng}]).addTo(map)
          .bindPopup('موقع الحافلة').openPopup();
      </script>
    </body>
    </html>
  `;

    if (loading) {
        return (
            <View className="flex-1 bg-gray-50">
                <AppBar title="تفاصيل الحافلة" showBack onBack={() => router.back()} />
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#03904C" />
                </View>
            </View>
        );
    }

    if (error || !bus) {
        return (
            <View className="flex-1 bg-gray-50">
                <AppBar title="تفاصيل الحافلة" showBack onBack={() => router.back()} />
                <View className="flex-1 items-center justify-center px-6">
                    <Text
                        className="text-red-500 text-center"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        {error || "لم يتم العثور على الحافلة"}
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-gray-50">
            <AppBar title="تفاصيل الحافلة" showBack onBack={() => router.back()} />

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Infos Bus */}
                <View
                    className="bg-white mx-4 mt-4 rounded-2xl p-5 shadow-sm"
                    style={{ elevation: 2 }}
                >
                    <Text
                        className="text-[#03904C] text-lg mb-4 text-right"
                        style={{ fontFamily: "Tajawal-Bold" }}
                    >
                        معلومات الحافلة
                    </Text>

                    {[
                        { label: "رقم اللوحة", value: bus.matricule },
                        { label: "الماركة", value: bus.brand },
                        { label: "الموديل", value: bus.model },
                        { label: "سنة الصنع", value: String(bus.year) },
                    ].map((item) => (
                        <View
                            key={item.label}
                            className="flex-row justify-between items-center py-2 border-b border-gray-100"
                        >
                            <Text
                                className="text-gray-700"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {item.value}
                            </Text>
                            <Text
                                className="text-gray-400 text-sm"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {item.label}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Map */}
                {bus.position?.lat && bus.position?.lng && (
                    <View
                        className="mx-4 mt-4 rounded-2xl overflow-hidden shadow-sm"
                        style={{ elevation: 2 }}
                    >
                        <Text
                            className="bg-white px-5 py-3 text-[#03904C] text-right"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            موقع الحافلة
                        </Text>
                        <WebView
                            source={{ html: mapHtml(bus.position.lat, bus.position.lng) }}
                            style={{ height: 220 }}
                            scrollEnabled={false}
                        />
                    </View>
                )}

                {/* Clockings */}
                <View
                    className="bg-white mx-4 mt-4 rounded-2xl p-5 shadow-sm mb-8"
                    style={{ elevation: 2 }}
                >
                    <Text
                        className="text-[#03904C] text-lg mb-4 text-right"
                        style={{ fontFamily: "Tajawal-Bold" }}
                    >
                        سجل التوقيت
                    </Text>

                    {/* Date Picker */}
                    <TouchableOpacity
                        className="flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4"
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Ionicons name="calendar-outline" size={18} color="#03904C" />
                        <Text
                            className="text-gray-700"
                            style={{ fontFamily: "Tajawal-Regular" }}
                        >
                            {formatDisplayDate(selectedDate)}
                        </Text>
                    </TouchableOpacity>

                    <DateTimePickerModal
                        isVisible={showDatePicker}
                        mode="date"
                        onConfirm={(date) => {
                            setShowDatePicker(false);
                            setSelectedDate(date);
                        }}
                        onCancel={() => setShowDatePicker(false)}
                        date={selectedDate}
                    />

                    {/* Liste clockings */}
                    {clockingsLoading ? (
                        <ActivityIndicator color="#03904C" className="mt-4" />
                    ) : clockings.length === 0 ? (
                        <View className="items-center py-6">
                            <Ionicons name="time-outline" size={36} color="#D1D5DB" />
                            <Text
                                className="text-gray-400 mt-2"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                لا توجد سجلات لهذا اليوم
                            </Text>
                        </View>
                    ) : (
                        clockings.map((c, idx) => (
                            <View
                                key={idx}
                                className="flex-row justify-between items-center py-3 border-b border-gray-100"
                            >
                                <View
                                    className={`px-2 py-1 rounded-full ${c.status === "entry" || c.status === "دخول"
                                        ? "bg-green-100"
                                        : "bg-orange-100"
                                        }`}
                                >
                                    <Text
                                        className={`text-xs ${c.status === "entry" || c.status === "دخول"
                                            ? "text-green-700"
                                            : "text-orange-700"
                                            }`}
                                        style={{ fontFamily: "Tajawal-Regular" }}
                                    >
                                        {c.status}
                                    </Text>
                                </View>
                                <View className="items-end">
                                    <Text
                                        className="text-gray-800 text-sm"
                                        style={{ fontFamily: "Tajawal-Bold" }}
                                    >
                                        {c.conducteur?.replace(/null/g, "") || "غير محدد"}
                                    </Text>
                                    <View className="flex-row items-center gap-2">
                                        <View className="flex-row items-center gap-2">
                                            <Ionicons
                                                name="location-outline"
                                                size={12}
                                                color="#9CA3AF"
                                            />
                                            <Text
                                                className="text-gray-400 text-xs max-w-[100px] truncate"
                                                style={{ fontFamily: "Tajawal-Regular" }}
                                            >
                                                {c.region || c.park || "غير محدد"}
                                            </Text>
                                        </View>
                                        <View className="flex-row items-center gap-2">
                                            <Ionicons name="time-outline" size={12} color="#9CA3AF" />
                                            <Text
                                                className="text-gray-400 text-xs"
                                                style={{ fontFamily: "Tajawal-Regular" }}
                                            >
                                                {new Date(c.created_at).toLocaleTimeString("ar-DZ", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>
        </View>
    );
}
