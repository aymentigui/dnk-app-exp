import AppBar from "@/components/AppBar";
import { fetchStatistics } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Platform,
    RefreshControl,
    Text,
    TouchableOpacity,
    View
} from "react-native";

interface RegionStatistic {
    id: string;
    name: string;
    description: string | null;
    address: string | null;
    totalClockings: number;
    exitClockings: number;
    entryClockings: number;
    uniqueExitVehicles: number;
    uniqueEntryVehicles: number;
    uniqueTotalVehicles: number;
    nbrVehicles?: number;
}

export default function StatisticsScreen() {
    const [statistics, setStatistics] = useState<RegionStatistic[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [totals, setTotals] = useState({
        totalClockings: 0,
        totalExits: 0,
        totalEntries: 0,
        totalUniqueVehicles: 0,
        totalRegions: 0,
        nbrVehicles: 0
    });

    useEffect(() => {
        loadStatistics();
    }, [selectedDate]);

    const loadStatistics = async () => {
        try {
            setLoading(true);
            setError("");

            // Format date as YYYY-MM-DD
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;

            const res = await fetchStatistics(formattedDate);

            if (res.data && res.data.data) {
                const statsData = res.data.data;
                setStatistics(statsData);

                // Calculate totals
                const calculatedTotals = statsData.reduce((acc: any, region: RegionStatistic) => {
                    acc.totalClockings += region.totalClockings;
                    acc.totalExits += region.exitClockings;
                    acc.totalEntries += region.entryClockings;
                    acc.totalUniqueVehicles += region.uniqueTotalVehicles;
                    acc.totalRegions += 1;
                    acc.nbrVehicles += region.nbrVehicles;
                    return acc;
                }, {
                    totalClockings: 0,
                    totalExits: 0,
                    totalEntries: 0,
                    totalUniqueVehicles: 0,
                    totalRegions: 0,
                    nbrVehicles: 0,
                });

                setTotals(calculatedTotals);
            }
        } catch (err: any) {
            setError("حدث خطأ أثناء تحميل الإحصائيات. يرجى المحاولة مجدداً");
            console.error("Error loading statistics:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        loadStatistics();
    };

    const handleDateChange = (event: any, date?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (date) {
            setSelectedDate(date);
        }
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('ar-DZ', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const renderStatCard = ({ item }: { item: RegionStatistic }) => (
        <View className="bg-white rounded-2xl mx-4 mb-4 p-4 shadow-sm" style={{ elevation: 2 }}>
            {/* Region Header */}
            <View className="border-b border-gray-100 pb-3 mb-3">
                <View className="flex-row justify-between items-center">
                    <View className="bg-[#03904C]/10 p-2 h-8 rounded-full">
                        <Text
                            className="text-gray-800 text-xs flex-1 text-right mr-2"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            المطلوب : {item.nbrVehicles ?? 0}
                        </Text>
                    </View>
                    <Text
                        className="text-gray-800 text-lg font-semibold flex-1 text-right mr-2"
                        style={{ fontFamily: "Tajawal-Bold" }}
                    >
                        {item.name}
                    </Text>
                </View>
                {(item.description || item.address) && (
                    <Text
                        className="text-gray-500 text-sm mt-1 text-right"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        {item.description || item.address}
                    </Text>
                )}
            </View>

            {/* Statistics Grid */}
            <View className="flex-row flex-wrap justify-between">
                {/* Total Clockings */}
                <View className="w-[48%] bg-gray-50 rounded-xl p-3 mb-2">
                    <Text
                        className="text-gray-500 text-xs mb-1"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        إجمالي التسجيلات
                    </Text>
                    <View className="flex-row items-center justify-between">
                        <Ionicons name="time" size={16} color="#6B7280" />
                        <Text
                            className="text-gray-800 text-lg font-bold"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            {item.totalClockings}
                        </Text>
                    </View>
                </View>

                {/* Unique Vehicles */}
                <View className="w-[48%] bg-gray-50 rounded-xl p-3 mb-2">
                    <Text
                        className="text-gray-500 text-xs mb-1"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        حافلات
                    </Text>
                    <View className="flex-row items-center justify-between">
                        <Ionicons name="bus" size={16} color="#6B7280" />
                        <Text
                            className="text-gray-800 text-lg font-bold"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            {item.uniqueTotalVehicles}
                        </Text>
                    </View>
                </View>

                {/* Exits */}
                <View className="w-[48%] bg-yellow-50 rounded-xl p-3">
                    <Text
                        className="text-yellow-600 text-xs mb-1"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        خروج
                    </Text>
                    <View className="flex-row items-center justify-between">
                        <Ionicons name="exit-outline" size={16} color="#B45309" />
                        <View className="items-end">
                            <Text
                                className="text-yellow-700 text-base font-bold"
                                style={{ fontFamily: "Tajawal-Bold" }}
                            >
                                {item.uniqueExitVehicles} حافلة
                            </Text>
                            <Text
                                className="text-yellow-500 text-xs"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {item.exitClockings}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Entries */}
                <View className="w-[48%] bg-green-50 rounded-xl p-3">
                    <Text
                        className="text-green-600 text-xs mb-1"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        دخول
                    </Text>
                    <View className="flex-row items-center justify-between">
                        <Ionicons name="enter-outline" size={16} color="#047857" />
                        <View className="items-end">
                            <Text
                                className="text-green-700 text-base font-bold"
                                style={{ fontFamily: "Tajawal-Bold" }}
                            >
                                {item.uniqueEntryVehicles} حافلة
                            </Text>
                            <Text
                                className="text-green-500 text-xs"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                {item.entryClockings}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );

    const renderHeader = () => (
        <View className="px-4 pt-2 pb-4">
            {/* Date Selector */}
            <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                className="bg-white border border-gray-200 rounded-xl p-4 mb-4"
                style={{ elevation: 1 }}
            >
                <View className="flex-row items-center justify-between">
                    <View className="bg-[#03904C]/10 p-2 rounded-full">
                        <Ionicons name="calendar" size={20} color="#03904C" />
                    </View>
                    <View className="flex-1 mr-3">
                        <Text
                            className="text-gray-500 text-xs mb-1"
                            style={{ fontFamily: "Tajawal-Regular" }}
                        >
                            التاريخ
                        </Text>
                        <Text
                            className="text-gray-800 text-base"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            {formatDate(selectedDate)}
                        </Text>
                    </View>
                    <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
                </View>
            </TouchableOpacity>

            {/* Summary Cards */}
            <View className="flex-row flex-wrap justify-between mb-2">
                {/* Total Regions */}
                <View className="w-[48%] bg-white rounded-xl p-4 mb-3 shadow-sm" style={{ elevation: 2 }}>
                    <View className="items-center">
                        <View className="bg-blue-100 p-3 rounded-full mb-2">
                            <Ionicons name="map" size={24} color="#1E40AF" />
                        </View>
                        <Text
                            className="text-gray-500 text-sm mb-1"
                            style={{ fontFamily: "Tajawal-Regular" }}
                        >
                            المناطق
                        </Text>
                        <Text
                            className="text-blue-600 text-2xl font-bold"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            {totals.totalRegions}
                        </Text>
                    </View>
                </View>

                {/* Total Vehicles */}
                <View className="w-[48%] bg-white rounded-xl p-4 mb-3 shadow-sm" style={{ elevation: 2 }}>
                    <View className="items-center">
                        <View className="bg-green-100 p-3 rounded-full mb-2">
                            <Ionicons name="bus" size={24} color="#047857" />
                        </View>
                        <Text
                            className="text-gray-500 text-sm mb-1"
                            style={{ fontFamily: "Tajawal-Regular" }}
                        >
                            حافلات
                        </Text>
                        <Text
                            className="text-green-600 text-2xl font-bold"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            {totals.totalUniqueVehicles}
                        </Text>
                    </View>
                </View>

                {/* Total Clockings */}
                <View className="w-[48%] bg-white rounded-xl p-4 shadow-sm" style={{ elevation: 2 }}>
                    <View className="items-center">
                        <View className="bg-purple-100 p-3 rounded-full mb-2">
                            <Ionicons name="time" size={24} color="#6B21A8" />
                        </View>
                        <Text
                            className="text-gray-500 text-sm mb-1"
                            style={{ fontFamily: "Tajawal-Regular" }}
                        >
                            إجمالي التسجيلات
                        </Text>
                        <Text
                            className="text-purple-600 text-2xl font-bold"
                            style={{ fontFamily: "Tajawal-Bold" }}
                        >
                            {totals.totalClockings}
                        </Text>
                    </View>
                </View>

                {/* Entries/Exits */}
                <View className="w-[48%] bg-white rounded-xl p-4 shadow-sm" style={{ elevation: 2 }}>
                    <View className="flex-row justify-around">
                        <View className="items-center">
                            <View className="bg-green-100 p-2 rounded-full mb-1">
                                <Ionicons name="enter-outline" size={20} color="#047857" />
                            </View>
                            <Text
                                className="text-green-600 text-lg font-bold"
                                style={{ fontFamily: "Tajawal-Bold" }}
                            >
                                {totals.totalEntries}
                            </Text>
                            <Text
                                className="text-gray-500 text-xs"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                دخول
                            </Text>
                        </View>
                        <View className="items-center">
                            <View className="bg-yellow-100 p-2 rounded-full mb-1">
                                <Ionicons name="exit-outline" size={20} color="#B45309" />
                            </View>
                            <Text
                                className="text-yellow-600 text-lg font-bold"
                                style={{ fontFamily: "Tajawal-Bold" }}
                            >
                                {totals.totalExits}
                            </Text>
                            <Text
                                className="text-gray-500 text-xs"
                                style={{ fontFamily: "Tajawal-Regular" }}
                            >
                                خروج
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View className="flex-1 bg-gray-50">
                <AppBar title="الإحصائيات" />
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#03904C" />
                    <Text
                        className="text-gray-500 mt-3"
                        style={{ fontFamily: "Tajawal-Regular" }}
                    >
                        جاري تحميل الإحصائيات...
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-gray-50">
            <AppBar title="الإحصائيات" />

            {error ? (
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
                        onPress={loadStatistics}
                    >
                        <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
                            إعادة المحاولة
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <FlatList
                        data={statistics}
                        keyExtractor={(item) => item.id}
                        renderItem={renderStatCard}
                        ListHeaderComponent={renderHeader}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={handleRefresh}
                                colors={["#03904C"]}
                                tintColor="#03904C"
                            />
                        }
                        ListEmptyComponent={
                            <View className="items-center justify-center py-10">
                                <Ionicons name="stats-chart" size={48} color="#D1D5DB" />
                                <Text
                                    className="text-gray-400 mt-3 text-center"
                                    style={{ fontFamily: "Tajawal-Regular" }}
                                >
                                    لا توجد إحصائيات لهذا اليوم
                                </Text>
                            </View>
                        }
                    />

                    {/* Date Picker */}
                    {showDatePicker && (
                        <DateTimePicker
                            value={selectedDate}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={handleDateChange}
                            maximumDate={new Date()}
                        />
                    )}
                </>
            )}
        </View>
    );
}