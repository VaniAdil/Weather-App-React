import { useState, useEffect } from "react";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState("metric");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  // Load history on first render
  useEffect(() => {
    const savedCities = JSON.parse(localStorage.getItem("cities")) || [];
    setHistory(savedCities);
  }, []);

  // Auto refetch when unit changes
  useEffect(() => {
    if (weather) {
      fetchWeather(weather.city);
    }
  }, [unit]);

  const fetchWeather = async (selectedCity) => {
    const searchCity = selectedCity || city;

    if (!searchCity.trim()) return;

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&units=${unit}&appid=${API_KEY}`
      );

      const data = await res.json();

      if (data.cod !== 200) {
        throw new Error(data.message);
      }

      const weatherData = {
        city: data.name,
        temperature: data.main.temp,
        condition: data.weather[0].main,
        icon: data.weather[0].icon,
      };

      setWeather(weatherData);

      // Update history (max 5, no duplicates)
      const updatedHistory = [
        data.name,
        ...history.filter((c) => c !== data.name),
      ].slice(0, 5);

      setHistory(updatedHistory);
      localStorage.setItem("cities", JSON.stringify(updatedHistory));

      setCity("");

    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  const toggleUnit = () => {
    setUnit((prev) => (prev === "metric" ? "imperial" : "metric"));
  };

  return (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 relative overflow-hidden">

    {/* Soft Glow Background Effect */}
    <div className="absolute w-96 h-96 bg-sky-400/20 blur-3xl rounded-full top-20 left-10 animate-pulse"></div>
    <div className="absolute w-96 h-96 bg-indigo-500/20 blur-3xl rounded-full bottom-10 right-10 animate-pulse"></div>

    <div className="relative bg-slate-800/70 backdrop-blur-2xl shadow-2xl rounded-3xl p-10 w-full max-w-md text-white transition-all duration-300 hover:scale-[1.02]">

      {/* Title */}
      <h1 className="text-3xl font-semibold text-center mb-8 tracking-tight">
        🌤 Weather Checker
      </h1>

      {/* Search */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchWeather()}
          className="flex-1 px-4 py-3 rounded-xl bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
        />

        <button
          onClick={() => fetchWeather()}
          className="bg-sky-500 px-5 py-3 rounded-xl font-medium hover:bg-sky-600 active:scale-95 transition shadow-lg"
        >
          Search
        </button>
      </div>

      {/* Toggle */}
      <div className="text-center mb-8">
        <button
          onClick={toggleUnit}
          className="text-sm text-sky-400 hover:underline transition"
        >
          Switch to {unit === "metric" ? "°F" : "°C"}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-center text-gray-400 animate-pulse">
          Fetching weather...
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="bg-red-500/20 text-red-400 p-3 rounded-xl text-center mb-4">
          {error}
        </p>
      )}

      {/* Weather */}
      {weather && (
        <div className="text-center space-y-4 transition-all duration-500">

          <h2 className="text-2xl font-medium">
            {weather.city}
          </h2>

          <img
            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
            alt="weather icon"
            className="mx-auto drop-shadow-xl"
          />

          <p className="text-6xl font-bold text-sky-400 tracking-tight">
            {weather.temperature}
            <span className="text-3xl align-top ml-1">
              °{unit === "metric" ? "C" : "F"}
            </span>
          </p>

          <p className="capitalize text-gray-300 text-lg">
            {weather.condition}
          </p>
        </div>
      )}

      {/* Recent Searches */}
      {history.length > 0 && (
        <div className="mt-10 text-center">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">
            Recent Searches
          </p>

          <div className="flex flex-wrap justify-center gap-2">
            {history.map((c, index) => (
              <button
                key={index}
                onClick={() => fetchWeather(c)}
                className="px-3 py-1 bg-slate-700 rounded-full text-sm hover:bg-sky-500 hover:text-white transition"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  </div>
);
}

export default App;