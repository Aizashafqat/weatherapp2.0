import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ActivityIndicator,
  Keyboard,
} from "react-native";

export default function HomeScreen() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const API_KEY = "73635102ef5d0a8561bef434e805ddf6"; // 🔴 Replace with your OpenWeather API key

  const fetchWeather = async (selectedCity?: string) => {
    const targetCity = selectedCity || city.trim();
    if (!targetCity) return;

    setLoading(true);
    Keyboard.dismiss();

    try {
      // Fetch current weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${targetCity}&units=metric&appid=${API_KEY}`
      );
      const weatherData = await weatherRes.json();

      // Fetch 5-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${targetCity}&units=metric&appid=${API_KEY}`
      );
      const forecastData = await forecastRes.json();

      if (weatherData.cod === 200 && forecastData.cod === "200") {
        setWeather(weatherData);
        processForecast(forecastData.list);
        setCity("");
        updateHistory(targetCity);
      } else {
        setWeather(null);
        setForecast([]);
        alert("City not found. Try again.");
      }
    } catch (error) {
      alert("Error fetching weather data.");
    } finally {
      setLoading(false);
    }
  };

  const updateHistory = (newCity: string) => {
    setHistory((prev) => {
      const updated = [newCity, ...prev.filter((c) => c !== newCity)];
      return updated.slice(0, 3);
    });
  };

  const processForecast = (list: any[]) => {
    // Group by date
    const daily: Record<string, any[]> = {};
    list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];
      if (!daily[date]) daily[date] = [];
      daily[date].push(item);
    });

    const today = new Date().toISOString().split("T")[0];
    const days = Object.keys(daily).filter((d) => d > today).slice(0, 3);

    const result = days.map((d) => {
      const temps = daily[d].map((x) => x.main.temp);
      const avgTemp =
        temps.reduce((sum, t) => sum + t, 0) / temps.length;

      // Most common condition
      const conditions = daily[d].map((x) => x.weather[0].main);
      const condition =
        conditions.sort(
          (a, b) =>
            conditions.filter((v) => v === a).length -
            conditions.filter((v) => v === b).length
        ).pop() || "Clear";

      return {
        date: d,
        temp: Math.round(avgTemp),
        condition,
      };
    });

    setForecast(result);
  };

  const getBackgroundImage = () => {
    if (!weather) return require("../../assets/rain.jpg");
    const condition = weather.weather[0].main.toLowerCase();

    switch (condition) {
      case "clear":
        return require("../../assets/clear.jpg");
      case "clouds":
        return require("../../assets/clouds.jpg");
      case "rain":
        return require("../../assets/rain.jpg");
      case "snow":
        return require("../../assets/snow.jpg");
     
    }
  };

  return (
    <ImageBackground source={getBackgroundImage()} style={styles.container}>
      <View style={styles.overlay}>
        <Text style={styles.title}>Weather App</Text>

        {/* Search Input */}
        <TextInput
          style={styles.input}
          placeholder="Enter city name"
          placeholderTextColor="#999"
          value={city}
          onChangeText={setCity}
        />

        {/* Search Button */}
        <TouchableOpacity style={styles.button} onPress={() => fetchWeather()}>
          <Text style={styles.buttonText}>Get Weather</Text>
        </TouchableOpacity>

        {/* Search History */}
        {history.length > 0 && (
          <View style={styles.historyContainer}>
            <Text style={styles.historyTitle}>Recent Searches:</Text>
            <View style={styles.historyButtons}>
              {history.map((h, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.historyButton}
                  onPress={() => fetchWeather(h)}
                >
                  <Text style={styles.historyText}>{h}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Loading Spinner */}
        {loading && (
          <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />
        )}

        {/* Weather Info */}
        {weather && (
          <View style={styles.weatherInfo}>
            <Text style={styles.city}>{weather.name}</Text>
            <Text style={styles.temp}>{Math.round(weather.main.temp)}°C</Text>
            <Text style={styles.condition}>{weather.weather[0].main}</Text>
          </View>
        )}

        {/* 3-Day Forecast */}
        {forecast.length > 0 && (
          <View style={styles.forecastContainer}>
            <Text style={styles.forecastTitle}>Next 3 Days</Text>
            {forecast.map((day, index) => (
              <View key={index} style={styles.forecastItem}>
                <Text style={styles.forecastDate}>{day.date}</Text>
                <Text style={styles.forecastTemp}>{day.temp}°C</Text>
                <Text style={styles.forecastCondition}>{day.condition}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-start",
    alignItems: "center",
    padding: 20,
    paddingTop: 80,
  },
  title: {
    fontSize: 28,
    color: "white",
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    width: "80%",
    height: 50,
    backgroundColor: "white",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#1E90FF",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginBottom: 15,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  historyContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  historyTitle: {
    color: "white",
    fontSize: 16,
    marginBottom: 5,
  },
  historyButtons: {
    flexDirection: "row",
    gap: 10,
  },
  historyButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  historyText: {
    color: "white",
    fontSize: 14,
  },
  weatherInfo: {
    marginTop: 30,
    alignItems: "center",
  },
  city: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
  },
  temp: {
    fontSize: 48,
    fontWeight: "bold",
    color: "white",
  },
  condition: {
    fontSize: 24,
    color: "white",
    marginTop: 10,
  },
  forecastContainer: {
    marginTop: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 15,
    borderRadius: 12,
    width: "90%",
  },
  forecastTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginBottom: 10,
    textAlign: "center",
  },
  forecastItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  forecastDate: {
    color: "white",
    fontSize: 16,
  },
  forecastTemp: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  forecastCondition: {
    color: "white",
    fontSize: 16,
  },
});
