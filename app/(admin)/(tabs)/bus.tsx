import AppBar from "@/components/AppBar";
import { fetchMyBuses } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface Bus {
    id: number;
    matricule: string;
    model: string;
    brand: string;
    year: number;
    status: string;
    last_region: string;
}

function getStatusColor(status: string) {
    switch (status?.toLowerCase()) {
        case "دخلت الحظيرة":
            return "bg-green-300 text-green-900";
        case "خرجت من الحظيرة":
            return "bg-green-100 text-green-700";
        case "في الصيانة":
            return "bg-red-100 text-red-700";
        case "دخلت المنطقة":
            return "bg-blue-100 text-blue-700";
        case "خرجت من المنطقة":
            return "bg-yellow-300 text-yellow-900";
        default:
            return "bg-gray-100 text-gray-600";
    }
}

export default function BusListScreen() {
    const [buses, setBuses] = useState<Bus[]>([]);
    const [nbrBuses, setNbrBuses] = useState(0);
    const [filtered, setFiltered] = useState<Bus[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const router = useRouter();

    useEffect(() => {
        loadBuses();
    }, []);

    useEffect(() => {
        const q = search.toLowerCase();
        setFiltered(
            buses.filter(
                (b) =>
                    b.matricule?.toLowerCase().includes(q) ||
                    b.brand?.toLowerCase().includes(q) ||
                    b.model?.toLowerCase().includes(q) ||
                    String(b.year).includes(q) ||
                    b.status?.toLowerCase().includes(q),
            ),
        );
    }, [search, buses]);

    const loadBuses = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await fetchMyBuses();
            setBuses(res.data.data || []);
            setNbrBuses(res.data.data.length || 0);
        } catch {
            setError("حدث خطأ أثناء تحميل الحافلات. يرجى المحاولة مجدداً");
        } finally {
            setLoading(false);
        }
    };

    const renderBus = ({ item }: { item: Bus }) => (
        <View
            className="bg-white rounded-2xl mx-4 mb-3 p-4 shadow-sm"
            style={{ elevation: 2 }}
        >
            <View className="flex-row justify-between items-start mb-2">
                <View
                    className={`px-2 py-1 rounded-full ${getStatusColor(item.status)}`}
                >
                    <Text className="text-xs" style={{ fontFamily: "Tajawal-Regular" }}>
                        {item.status}
                    </Text>
                </View>
                <Text
                    className="text-gray-800 text-base font-semibold"
                    style={{ fontFamily: "Tajawal-Bold", textAlign: "right" }}
                >
                    {item.matricule}
                </Text>
            </View>

            <View className="flex-row justify-end gap-4 mb-3">
                <Text
                    className="text-gray-500 text-sm"
                    style={{ fontFamily: "Tajawal-Regular" }}
                >
                    {item.year}
                </Text>
                <Text
                    className="text-gray-500 text-sm"
                    style={{ fontFamily: "Tajawal-Regular" }}
                >
                    {item.model}
                </Text>
                <Text
                    className="text-gray-600 text-sm"
                    style={{ fontFamily: "Tajawal-Regular" }}
                >
                    {item.brand}
                </Text>
                <Text
                    className="text-gray-600 text-sm"
                    style={{ fontFamily: "Tajawal-Regular" }}
                >
                    {item.last_region}
                </Text>
            </View>

            <TouchableOpacity
                className="bg-[#03904C] rounded-xl py-2 items-center"
                onPress={() => router.push(`/${item.id}`)}
            >
                <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
                    عرض الحافلة
                </Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View className="flex-1 bg-gray-50">
            <AppBar title="الحافلات" />

            {/* Stats Card - Number of Buses */}
            <View className="px-4 py-2">
                <View
                    className="bg-white rounded-xl p-4 shadow-sm"
                    style={{ elevation: 2 }}
                >
                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                            <View className="bg-[#03904C]/10 p-3 rounded-full">
                                <Ionicons name="bus" size={24} color="#03904C" />
                            </View>
                            <View className="mr-3">
                                <Text
                                    className="text-gray-500 text-sm"
                                    style={{ fontFamily: "Tajawal-Regular" }}
                                >
                                    إجمالي الحافلات
                                </Text>
                                <Text
                                    className="text-2xl font-bold text-gray-800"
                                    style={{ fontFamily: "Tajawal-Bold" }}
                                >
                                    {nbrBuses}
                                </Text>
                            </View>
                        </View>

                        {/* Optional: Show filtered count if search is active */}
                        {search !== "" && (
                            <View className="bg-gray-100 px-3 py-1 rounded-full">
                                <Text
                                    className="text-gray-600 text-sm"
                                    style={{ fontFamily: "Tajawal-Regular" }}
                                >
                                    {filtered.length} من أصل {nbrBuses}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>

            {/* Search */}
            <View className="px-4 py-2">
                <View className="flex-row items-center bg-white border border-gray-200 rounded-xl px-3">
                    <Ionicons name="search-outline" size={18} color="#9CA3AF" />
                    <TextInput
                        className="flex-1 py-3 px-2 text-right text-gray-800"
                        style={{ fontFamily: "Tajawal-Regular" }}
                        placeholder="بحث عن حافلة..."
                        placeholderTextColor="#9CA3AF"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#03904C" />
                    <Text
                        className="text-gray-500 mt-3"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        جاري التحميل...
                    </Text>
                </View>
            ) : error ? (
                <View className="flex-1 items-center justify-center px-6">
                    <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                    <Text
                        className="text-red-500 text-center mt-3"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        {error}
                    </Text>
                    <TouchableOpacity
                        className="mt-4 bg-[#03904C] px-6 py-3 rounded-xl"
                        onPress={loadBuses}
                    >
                        <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
                            إعادة المحاولة
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : filtered.length === 0 ? (
                <View className="flex-1 items-center justify-center">
                    <Ionicons name="bus-outline" size={48} color="#D1D5DB" />
                    <Text
                        className="text-gray-400 mt-3"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        لا توجد حافلات
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderBus}
                    contentContainerStyle={{ paddingTop: 4, paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={
                        // Optional: Add a small header with count
                        <View className="px-4 pb-2">
                            <Text
                                className="text-gray-500 text-sm"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {filtered.length} حافلة {filtered.length !== 1 ? "" : ""}
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}
