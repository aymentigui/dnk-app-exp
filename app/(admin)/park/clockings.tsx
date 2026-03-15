import AppBar from "@/components/AppBar";
import useParkStore from "@/hooks/usePark";
import {
  fetchMyBusesEntryPark,
  fetchMybusesExistWithoutClockingPark,
  fetchMyBusesExitPark,
  fetchMybusesNotExitPark,
} from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  ScrollView,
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
  last_region?: string;
  clocking_time?: string;
  region_name?: string;
}

type FilterType = "exit" | "entry" | "without-clocking" | "not-exit" | null;

interface FilterOption {
  id: FilterType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  api: (date: string, park_id: string) => Promise<any>;
}

const FILTER_OPTIONS: FilterOption[] = [
  {
    id: "exit",
    label: "خرجت من الحظيرة",
    icon: "exit-outline",
    color: "#10B981",
    api: fetchMyBusesExitPark,
  },
  {
    id: "entry",
    label: "دخلت الحظيرة",
    icon: "enter-outline",
    color: "#3B82F6",
    api: fetchMyBusesEntryPark,
  },
  {
    id: "without-clocking",
    label: "خرجت ولم تدخل منطقة",
    icon: "alert-circle-outline",
    color: "#F59E0B",
    api: fetchMybusesExistWithoutClockingPark,
  },
  {
    id: "not-exit",
    label: "لم تخرج من الحظيرة",
    icon: "time-outline",
    color: "#6B7280",
    api: fetchMybusesNotExitPark,
  },
];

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

export default function BusRecordingsScreen() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [filtered, setFiltered] = useState<Bus[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("exit");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [stats, setStats] = useState({
    exit: 0,
    entry: 0,
    withoutClocking: 0,
    notExit: 0,
  });
  const { park_id, park_name } = useParkStore();

  const router = useRouter();

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const loadAllStats = async (date: string) => {
    try {
      const promises = FILTER_OPTIONS.map((option) =>
        option.api(date, park_id!).catch(() => ({ data: { data: [] } })),
      );

      const results = await Promise.all(promises);

      setStats({
        exit: results[0]?.data?.data?.length || 0,
        entry: results[1]?.data?.data?.length || 0,
        withoutClocking: results[2]?.data?.data?.length || 0,
        notExit: results[3]?.data?.data?.length || 0,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const loadBuses = async () => {
    if (!activeFilter) return;

    try {
      setLoading(true);
      setError("");

      const dateStr = formatDate(selectedDate);

      // Load stats in background
      loadAllStats(dateStr);

      // Find the active filter option
      const filterOption = FILTER_OPTIONS.find((f) => f.id === activeFilter);
      if (!filterOption) return;

      const res = await filterOption.api(dateStr, park_id!);
      setBuses(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "حدث خطأ أثناء تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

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
    if (activeFilter) {
      loadBuses();
    }
  }, [activeFilter, selectedDate]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      buses.filter(
        (b) =>
          b.matricule?.toLowerCase().includes(q) ||
          b.brand?.toLowerCase().includes(q) ||
          b.model?.toLowerCase().includes(q) ||
          b.region_name?.toLowerCase().includes(q) ||
          String(b.year).includes(q),
      ),
    );
  }, [search, buses]);

  const handleFilterSelect = (filterId: FilterType) => {
    setActiveFilter(filterId);
    setShowFilterModal(false);
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };

  const renderBus = ({ item }: { item: Bus }) => (
    <View
      className="bg-white rounded-2xl mx-4 mb-3 p-4 shadow-sm"
      style={{ elevation: 2 }}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View
          className={`px-2 py-1 rounded-full ${getStatusColor(item.status || "خرجت من الحظيرة")}`}
        >
          <Text className="text-xs" style={{ fontFamily: "Tajawal-Regular" }}>
            {item.status ||
              (activeFilter === "exit" ? "خرجت من الحظيرة" : "دخلت الحظيرة")}
          </Text>
        </View>
        <Text
          className="text-gray-800 text-base font-semibold"
          style={{ fontFamily: "Tajawal-Bold", textAlign: "right" }}
        >
          {item.matricule}
        </Text>
      </View>

      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row gap-2">
          {item.clocking_time && (
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={14} color="#6B7280" />
              <Text
                className="text-gray-500 text-xs mr-1"
                style={{ fontFamily: "Tajawal-Regular" }}
              >
                {item.clocking_time}
              </Text>
            </View>
          )}
          {item.region_name && (
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={14} color="#6B7280" />
              <Text
                className="text-gray-500 text-xs mr-1"
                style={{ fontFamily: "Tajawal-Regular" }}
              >
                {item.region_name}
              </Text>
            </View>
          )}
        </View>
        <View className="flex-row gap-3">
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
        </View>
      </View>

      <TouchableOpacity
        className="bg-[#03904C] rounded-xl py-2 items-center"
        onPress={() => router.push(`/${item.id}`)}
      >
        <Text className="text-white" style={{ fontFamily: "Tajawal-Bold" }}>
          عرض التفاصيل
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderStatsCard = () => (
    <View className="px-4 py-2">
      <View
        className="bg-white rounded-xl p-4 shadow-sm"
        style={{ elevation: 2 }}
      >
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <View className="bg-[#03904C]/10 p-3 rounded-full">
              <Ionicons name="calendar" size={24} color="#03904C" />
            </View>
            <View className="mr-3">
              <Text
                className="text-gray-500 text-sm"
                style={{ fontFamily: "Tajawal-Regular" }}
              >
                إجمالي التسجيلات
              </Text>
              <Text
                className="text-2xl font-bold text-gray-800"
                style={{ fontFamily: "Tajawal-Bold" }}
              >
                {buses.length}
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

        {/* Quick Stats */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-2"
        >
          {FILTER_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => handleFilterSelect(option.id)}
              className={`ml-3 p-3 rounded-xl border ${activeFilter === option.id
                ? "border-[#03904C] bg-[#03904C]/5"
                : "border-gray-200"
                }`}
              style={{ minWidth: 100 }}
            >
              <View className="items-center">
                <Ionicons
                  name={option.icon}
                  size={20}
                  color={activeFilter === option.id ? "#03904C" : option.color}
                />
                <Text
                  className={`text-xs mt-1 ${activeFilter === option.id
                    ? "text-[#03904C]"
                    : "text-gray-600"
                    }`}
                  style={{ fontFamily: "Tajawal-Bold" }}
                >
                  {option.label}
                </Text>
                <Text
                  className="text-sm font-bold"
                  style={{
                    fontFamily: "Tajawal-Bold",
                    color:
                      activeFilter === option.id ? "#03904C" : option.color,
                  }}
                >
                  {option.id === "exit" && stats.exit}
                  {option.id === "entry" && stats.entry}
                  {option.id === "without-clocking" && stats.withoutClocking}
                  {option.id === "not-exit" && stats.notExit}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <AppBar title={park_name ?? "تسجيلات الحافلات"} onBack={() => router.replace("/(admin)/(tabs)")} showBack={true} />

      {renderStatsCard()}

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
            لا توجد تسجيلات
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
            <View className="px-4 pb-2">
              <Text
                className="text-gray-500 text-sm"
                style={{ fontFamily: "Tajawal-Regular" }}
              >
                {filtered.length} تسجيل {filtered.length !== 1 ? "" : ""}
              </Text>
            </View>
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
