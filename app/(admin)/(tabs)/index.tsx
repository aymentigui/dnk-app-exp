import AppBar from "@/components/AppBar";
import useParkStore from "@/hooks/usePark";
import { fetchParks } from "@/services/api";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Park {
    id: number;
    name: string;
}

export default function ParkListScreen() {
    const insets = useSafeAreaInsets();
    const [parks, setParks] = useState<Park[]>([]);
    const [nbrParks, setNbrParks] = useState(0);
    const [filtered, setFiltered] = useState<Park[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const router = useRouter();
    const { setPark } = useParkStore()

    useEffect(() => {
        loadParks();
    }, []);

    useEffect(() => {
        const q = search.toLowerCase();
        setFiltered(
            parks.filter(
                (p) =>
                    p.name?.toLowerCase().includes(q) ||
                    String(p.id).includes(q)
            ),
        );
    }, [search, parks]);

    const handleParkPress = (park: Park) => {
        setPark(park.id.toString(), park.name);
        router.push({
            pathname: "/(admin)/park",
        });

    };

    const loadParks = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await fetchParks();
            setParks(res.data.data || []);
            setNbrParks(res.data.data.length || 0);
        } catch {
            setError("حدث خطأ أثناء تحميل الحظائر. يرجى المحاولة مجدداً");
        } finally {
            setLoading(false);
        }
    };

    const renderPark = ({ item }: { item: Park }) => (
        <View
            className="bg-white rounded-2xl mx-4 mb-3 p-4 shadow-sm"
            style={{ elevation: 2 }}
        >
            <View className="flex flex-row m-4">
                <Text
                    className="text-gray-800 w-full text-base font-semibold"
                    style={{ fontFamily: "Tajawal-Bold", textAlign: "right" }}
                >
                    {item.name}
                </Text>
            </View>


            <TouchableOpacity
                className="bg-[#03904C] rounded-xl py-2 items-center"
                onPress={() => handleParkPress(item)}
            >
                <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
                    عرض الحافلات
                </Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View
            className="flex-1 bg-gray-50 ">

            <AppBar title="الحظائر" />

            {/* Stats Card - Number of Parks */}
            <View className="px-4 py-2">
                <View
                    className="bg-white rounded-xl p-4 shadow-sm"
                    style={{ elevation: 2 }}
                >
                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                            <View className="bg-[#03904C]/10 p-3 rounded-full">
                                <Ionicons name="business" size={24} color="#03904C" />
                            </View>
                            <View className="mr-3">
                                <Text
                                    className="text-gray-500 text-sm"
                                    style={{ fontFamily: "Tajawal-Regular" }}
                                >
                                    إجمالي الحظائر
                                </Text>
                                <Text
                                    className="text-2xl font-bold text-gray-800"
                                    style={{ fontFamily: "Tajawal-Bold" }}
                                >
                                    {nbrParks}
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
                                    {filtered.length} من أصل {nbrParks}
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
                        placeholder="بحث عن حظيرة..."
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
                        onPress={loadParks}
                    >
                        <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
                            إعادة المحاولة
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : filtered.length === 0 ? (
                <View className="flex-1 items-center justify-center">
                    <Ionicons name="business-outline" size={48} color="#D1D5DB" />
                    <Text
                        className="text-gray-400 mt-3"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        لا توجد حظائر
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderPark}
                    contentContainerStyle={{ paddingTop: 4, paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={
                        <View className="px-4 pb-2">
                            <Text
                                className="text-gray-500 text-sm"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {filtered.length} حظيرة
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}