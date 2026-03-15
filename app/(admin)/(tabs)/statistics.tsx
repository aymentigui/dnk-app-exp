import AppBar from "@/components/AppBar";
import useParkStore from "@/hooks/usePark";
import {
    fetchCountBus,
    fetchMyBusesEntryPark,
    fetchMybusesExistWithoutClockingPark,
    fetchMyBusesExitPark,
    fetchMybusesNotExitPark,
    fetchParks
} from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

interface Park {
    id: string;
    name: string;
    location: string;
    capacity: number;
    created_at: string;
}

interface ParkStats {
    exit: number;
    entry: number;
    withoutClocking: number;
    notExit: number;
    total: number;
}

interface ParkWithStats extends Park {
    stats: ParkStats;
}

const StatCard = ({
    icon,
    label,
    value,
    color,
    bgColor
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: number;
    color: string;
    bgColor: string;
}) => (
    <View className="bg-white rounded-xl p-3 flex-1 mx-1 shadow-sm" style={{ elevation: 2 }}>
        <View className={`${bgColor} w-8 h-8 rounded-full items-center justify-center mb-2`}>
            <Ionicons name={icon} size={16} color={color} />
        </View>
        <Text className="text-gray-600 text-xs" style={{ fontFamily: "Tajawal-Regular" }}>
            {label}
        </Text>
        <Text className="text-lg font-bold" style={{ fontFamily: "Tajawal-Bold", color }}>
            {value}
        </Text>
    </View>
);

export default function ParksStatisticsScreen() {
    const [parks, setParks] = useState<Park[]>([]);
    const [parksWithStats, setParksWithStats] = useState<ParkWithStats[]>([]);
    const [filteredParks, setFilteredParks] = useState<ParkWithStats[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [nbrParks, setNbrParks] = useState(0);
    const [globalStats, setGlobalStats] = useState({
        exit: 0,
        entry: 0,
        withoutClocking: 0,
        notExit: 0,
        total: 0,
    });

    const { setPark } = useParkStore();
    const router = useRouter();

    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    const loadParkStats = async (park: Park, dateStr: string): Promise<ParkStats> => {
        try {
            const [exitRes, entryRes, withoutClockingRes, notExitRes, countBusRes] = await Promise.all([
                fetchMyBusesExitPark(dateStr, String(park.id)).catch(() => ({ data: { data: [] } })),
                fetchMyBusesEntryPark(dateStr, String(park.id)).catch(() => ({ data: { data: [] } })),
                fetchMybusesExistWithoutClockingPark(dateStr, String(park.id)).catch(() => ({ data: { data: [] } })),
                fetchMybusesNotExitPark(dateStr, String(park.id)).catch(() => ({ data: { data: [] } })),
                fetchCountBus(park.id)
            ]);

            const exit = exitRes?.data?.data?.length || 0;
            const entry = entryRes?.data?.data?.length || 0;
            const withoutClocking = withoutClockingRes?.data?.data?.length || 0;
            const notExit = notExitRes?.data?.data?.length || 0;
            const countBus = countBusRes?.data?.data || 0;
            return {
                exit,
                entry,
                withoutClocking,
                notExit,
                total: countBus,
            };
        } catch (error) {
            console.error(`Error loading stats for park ${park.id}:`, error);
            return {
                exit: 0,
                entry: 0,
                withoutClocking: 0,
                notExit: 0,
                total: 0,
            };
        }
    };

    const loadAllParksWithStats = async () => {
        try {
            const dateStr = formatDate(selectedDate);

            // Load parks
            const parksRes = await fetchParks();
            const parksData = parksRes.data.data || [];
            setParks(parksData);
            setNbrParks(parksData.length);

            // Load stats for each park
            const parksWithStatsPromises = parksData.map(async (park: Park) => {
                const stats = await loadParkStats(park, dateStr);
                return { ...park, stats };
            });

            const parksWithStatsData = await Promise.all(parksWithStatsPromises);
            setParksWithStats(parksWithStatsData);
            setFilteredParks(parksWithStatsData);

            // Calculate global stats
            const global = parksWithStatsData.reduce(
                (acc, park) => ({
                    exit: acc.exit + park.stats.exit,
                    entry: acc.entry + park.stats.entry,
                    withoutClocking: acc.withoutClocking + park.stats.withoutClocking,
                    notExit: acc.notExit + park.stats.notExit,
                    total: acc.total + park.stats.total,
                }),
                { exit: 0, entry: 0, withoutClocking: 0, notExit: 0, total: 0 }
            );
            setGlobalStats(global);

        } catch (err: any) {
            setError(err.response?.data?.message || "حدث خطأ أثناء تحميل البيانات");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        setRefreshing(true);
        loadAllParksWithStats();
    }, [selectedDate]);

    useEffect(() => {
        const q = search.toLowerCase();
        setFilteredParks(
            parksWithStats.filter(
                (park) =>
                    park.name?.toLowerCase().includes(q) ||
                    park.location?.toLowerCase().includes(q) ||
                    String(park.capacity).includes(q)
            )
        );
    }, [search, parksWithStats]);

    const onRefresh = () => {
        setRefreshing(true);
        loadAllParksWithStats();
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setSelectedDate(selectedDate);
        }
    };

    const handlePressPark = (item: ParkWithStats) => {
        // setPark(item.id, item.name)
        // router.push(`/(admin)/park/clockings`)
    }

    const renderParkCard = ({ item }: { item: ParkWithStats }) => (
        <TouchableOpacity
            className="bg-white rounded-2xl mx-4 mb-4 p-4 shadow-sm"
            style={{ elevation: 2 }}
            onPress={() => handlePressPark(item)}
        >
            {/* Park Header */}
            <View className="flex-row justify-between items-center mb-3">
                <View className="bg-[#03904C]/10 p-2 rounded-full">
                    <Ionicons name="business-outline" size={20} color="#03904C" />
                </View>
                <View className="flex-1 mr-3">
                    <Text
                        className="text-gray-800 text-base font-semibold"
                        style={{ fontFamily: "Tajawal-Bold", textAlign: "right" }}
                    >
                        {item.name}
                    </Text>
                    <View className="flex-row items-center justify-end mt-1">
                        <Ionicons name="location-outline" size={12} color="#6B7280" />
                        <Text
                            className="text-gray-500 text-xs mr-1"
                            style={{ fontFamily: "Tajawal-Regular" }}
                        >
                            {item.location}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Stats Grid */}
            <View className="flex-row mb-3">
                <StatCard
                    icon="exit-outline"
                    label="خرجت"
                    value={item.stats.exit}
                    color="#10B981"
                    bgColor="bg-green-50"
                />
                <StatCard
                    icon="enter-outline"
                    label="دخلت"
                    value={item.stats.entry}
                    color="#3B82F6"
                    bgColor="bg-blue-50"
                />
                <StatCard
                    icon="alert-circle-outline"
                    label="لم تدخل المنطقة"
                    value={item.stats.withoutClocking}
                    color="#F59E0B"
                    bgColor="bg-yellow-50"
                />
                <StatCard
                    icon="time-outline"
                    label="لم تخرج"
                    value={item.stats.notExit}
                    color="#6B7280"
                    bgColor="bg-gray-50"
                />
            </View>

            {/* Footer */}
            <View className="flex-row justify-between items-center pt-2 border-t border-gray-100">
                <View className="flex-row items-center">
                    <Ionicons name="bus-outline" size={14} color="#03904C" />
                    <Text
                        className="text-[#03904C] text-xs mr-1"
                        style={{ fontFamily: "Tajawal-Bold" }}
                    >
                        اجمالي الحافلات: {item.stats.total}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderHeader = () => (
        <View>
            {/* Global Stats Card */}
            <View className="mx-4 mb-4">
                <View className="bg-white rounded-xl p-4 shadow-sm" style={{ elevation: 2 }}>
                    <View className="flex-row items-center justify-between mb-4">
                        <View className="flex-row items-center">
                            <View className="bg-[#03904C]/10 p-3 rounded-full">
                                <Ionicons name="stats-chart" size={24} color="#03904C" />
                            </View>
                            <View className="mr-3">
                                <Text
                                    className="text-gray-500 text-sm"
                                    style={{ fontFamily: "Tajawal-Regular" }}
                                >
                                    اجمالي الحافلات
                                </Text>
                                <Text
                                    className="text-2xl font-bold text-gray-800"
                                    style={{ fontFamily: "Tajawal-Bold" }}
                                >
                                    {globalStats.total}
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={() => setShowDatePicker(true)}
                            className="bg-gray-100 px-4 py-2 rounded-xl flex-row items-center"
                        >
                            <Ionicons name="calendar-outline" size={16} color="#4B5563" />
                            <Text
                                className="text-gray-700 mr-2"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {formatDate(selectedDate)}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Global Stats Grid */}
                    <View className="flex-row">
                        <StatCard
                            icon="exit-outline"
                            label="خرجت"
                            value={globalStats.exit}
                            color="#10B981"
                            bgColor="bg-green-50"
                        />
                        <StatCard
                            icon="enter-outline"
                            label="دخلت"
                            value={globalStats.entry}
                            color="#3B82F6"
                            bgColor="bg-blue-50"
                        />
                        <StatCard
                            icon="alert-circle-outline"
                            label="بدون توقيت"
                            value={globalStats.withoutClocking}
                            color="#F59E0B"
                            bgColor="bg-yellow-50"
                        />
                        <StatCard
                            icon="time-outline"
                            label="لم تخرج"
                            value={globalStats.notExit}
                            color="#6B7280"
                            bgColor="bg-gray-50"
                        />
                    </View>
                </View>
            </View>

            {/* Search */}
            <View className="px-4 mb-4">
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

            {/* Stats Summary */}
            <View className="px-4 mb-2 flex-row justify-between items-center">
                <Text
                    className="text-gray-500 text-sm"
                    style={{ fontFamily: "Tajawal-Regular" }}
                >
                    {filteredParks.length} حظيرة من أصل {nbrParks}
                </Text>
                <TouchableOpacity
                    onPress={onRefresh}
                    className="p-2"
                >
                    <Ionicons name="refresh-outline" size={20} color="#03904C" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-gray-50">
            <AppBar title="إحصائيات الحظائر" />

            {loading && !refreshing ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#03904C" />
                    <Text
                        className="text-gray-500 mt-3"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        جاري تحميل الإحصائيات...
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
                        onPress={loadAllParksWithStats}
                    >
                        <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
                            إعادة المحاولة
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={filteredParks}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderParkCard}
                    ListHeaderComponent={renderHeader}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={["#03904C"]}
                            tintColor="#03904C"
                        />
                    }
                    ListEmptyComponent={
                        !loading ? (
                            <View className="flex-1 items-center justify-center py-10">
                                <Ionicons name="business-outline" size={48} color="#D1D5DB" />
                                <Text
                                    className="text-gray-400 mt-3"
                                    style={{ fontFamily: "Tajawal-Regular" }}
                                >
                                    لا توجد حظائر مطابقة للبحث
                                </Text>
                            </View>
                        ) : <ActivityIndicator />
                    }
                />
            )}

            {/* Date Picker Modal */}
            {showDatePicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}
        </View>
    );
}