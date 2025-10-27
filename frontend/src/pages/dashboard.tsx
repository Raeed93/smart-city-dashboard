// frontend/src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import BarChartComponent from '../components/BarChartComponent'; // Import the new BarChartComponent
import MapComponent from '../components/MapComponent'; // Import the new MapComponent


// We'll define an interface for our Reading data structure
interface Reading {
  id: number;
  sensorId: number;
  value: number;
  timestamp: string; // ISO date string
}

const API_BASE_URL = 'http://localhost:4000/api'; // Your backend API base URL

const Dashboard: React.FC = () => {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false); // State for WebSocket connection

  // State for example chart data
  const [chartData, setChartData] = useState<number[]>([]);
  const [chartLabels, setChartLabels] = useState<string[]>([]);

  // State for map data
  const [mapCenter, setMapCenter] = useState<[number, number]>([51.505, -0.09]);
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [mapMarkers, setMapMarkers] = useState<{ position: [number, number]; popupText: string }[]>([]);


  useEffect(() => {
    let socket: Socket | null = null;

    const fetchReadings = async () => {
      try {
        const response = await axios.get<Reading[]>(`${API_BASE_URL}/readings`);
        // Group readings by sensorId and keep only the latest for each sensor
        const latestReadingsMap = new Map<number, Reading>();
        response.data.forEach(reading => {
          if (!latestReadingsMap.has(reading.sensorId) || new Date(reading.timestamp) > new Date(latestReadingsMap.get(reading.sensorId)!.timestamp)) {
            latestReadingsMap.set(reading.sensorId, reading);
          }
        });
        setReadings(Array.from(latestReadingsMap.values()));

        // --- Simulate data for the bar chart ---
        // In a real application, you would fetch historical data for the chart
        const dummyChartData = [10, 25, 15, 30, 20, 35, 28];
        const dummyChartLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        setChartData(dummyChartData);
        setChartLabels(dummyChartLabels);

        // --- Simulate data for the map ---
        // In a real application, sensor data might include GPS coordinates
        setMapCenter([51.505, -0.09]); // Example: London
        setMapMarkers([
          { position: [51.505, -0.09], popupText: 'Sensor 56: Main Bridge' },
          { position: [51.51, -0.1], popupText: 'Sensor 101: Park Entrance' },
        ]);

      } catch (err) {
        console.error("Error fetching readings:", err);
        setError("Failed to fetch initial sensor readings.");
      } finally {
        setLoading(false);
      }
    };

    const setupWebSocket = () => {
      socket = io('http://localhost:4000');

      socket.on('connect', () => {
        console.log('Connected to WebSocket server');
        setIsConnected(true);
      });

      socket.on('new-reading', (newReading: Reading) => {
        console.log('New reading received via WebSocket:', newReading);
        setReadings((prevReadings) => {
          // Update existing sensor reading or add new one, ensuring latest value
          const existingIndex = prevReadings.findIndex(r => r.sensorId === newReading.sensorId);
          if (existingIndex > -1) {
            // If the new reading is newer, update it
            if (new Date(newReading.timestamp) > new Date(prevReadings[existingIndex].timestamp)) {
              const updatedReadings = [...prevReadings];
              updatedReadings[existingIndex] = newReading;
              return updatedReadings;
            }
            return prevReadings; // New reading is older or same, keep existing
          } else {
            // Add new sensor reading
            return [newReading, ...prevReadings];
          }
        });
      });

      socket.on('disconnect', () => {
        console.log('Disconnected from WebSocket server');
        setIsConnected(false);
      });

      socket.on('error', (err) => {
        console.error('WebSocket error:', err);
        setError("WebSocket connection error.");
        setIsConnected(false);
      });
    };

    fetchReadings();
    setupWebSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []); // Empty dependency array means this runs once on mount

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        <div className="text-xl text-gray-400">Loading dashboard data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        <div className="p-8 text-center text-red-500 bg-gray-800 rounded-lg shadow-lg">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-white">
      {/* Dashboard Header */}
      <header className="bg-gray-800 p-4 shadow-md">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center space-x-3">
            <div className="text-blue-400">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
            </div>
            <h1 className="text-2xl font-bold">LIVE SENSOR DASHBOARD</h1>
          </div>
          <div className="flex items-center space-x-4 text-gray-400">
              <button className="hover:text-white"><svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path></svg></button>
              <button className="hover:text-white"><svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"></path></svg></button>
              <button className="hover:text-white"><svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"></path></svg></button>
          </div>
        </div>
        {/* Connection status below the main header */}
        <div className="flex items-center text-sm ml-9" style={{ color: isConnected ? '#4CAF50' : '#FFC107' }}>
            <span className="relative flex h-2 w-2">
              {isConnected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
            </span>
            <span className="ml-2">{isConnected ? 'Connected to Webblast server' : 'Disconnected'}</span>
          </div>
      </header>

      {/* Main Content Area (Sensor Grid and Charts/Map) */}
      <main className="p-6 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sensor readings */}
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {readings.length === 0 ? (
              <p className="col-span-full text-center text-gray-500 text-lg">No readings available yet. Try posting some data!</p>
            ) : (
              readings.sort((a,b) => a.sensorId - b.sensorId).map((reading) => (
                <div key={reading.sensorId} className="bg-gray-800 p-4 rounded-lg shadow-lg flex flex-col justify-between h-48">
                  <div>
                    <div className="flex justify-between items-center text-gray-400 text-sm mb-2">
                      <span>Sensor ID: {reading.sensorId}</span>
                      <span>G2873</span>
                    </div>
                    <p className={`text-5xl font-extrabold ${reading.sensorId === 12 ? 'text-blue-400' : reading.sensorId === 4 ? 'text-orange-400' : 'text-green-400'} mb-2`}>
                      {reading.value}
                      <span className="text-2xl ml-1">
                        {reading.sensorId === 12 && '°C'}
                        {reading.sensorId === 4 && 'p(cm)'}
                        {reading.sensorId === 56 && 'km/h'}
                        {reading.sensorId === 78 && '%'}
                        {reading.sensorId === 1 && 'LUX'}
                        {reading.sensorId === 102 && 'hPa'}
                        {!['12', '4', '56', '78', '1', '102'].includes(reading.sensorId.toString()) && ' units'}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Time: {new Date(reading.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on {new Date(reading.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  {/* Placeholder for graph - In a real app, you'd integrate a charting library here */}
                  <div className="h-16 bg-gray-700 rounded mt-4 flex items-center justify-center text-gray-500 text-xs">
                    [Chart for Sensor {reading.sensorId} Placeholder]
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right-hand column for charts and map */}
          <div className="lg:col-span-1 flex flex-col space-y-6">
            {/* Example Chart Placeholder (now a real component) */}
            <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-64 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center text-gray-400 text-sm mb-2">
                  <span>Sensor Data Trends</span>
                  <span>G2873</span>
                </div>
                {/* Render the BarChartComponent */}
                <div className="h-48 mt-2">
                  <BarChartComponent data={chartData} labels={chartLabels} title="Weekly Sensor Activity" />
                </div>
              </div>
            </div>

            {/* Traffic Flow Sensor display (Map - now a real component) */}
            <div className="bg-gray-800 p-4 rounded-lg shadow-lg flex-grow flex flex-col justify-between">
              <div>
                  <div className="flex justify-between items-center text-gray-400 text-sm mb-2">
                      <span>Traffic Flow - Sensor 56</span>
                  </div>
                  <div className="h-64 mt-2"> {/* Increased height for better map view */}
                    <MapComponent center={mapCenter} zoom={mapZoom} markers={mapMarkers} />
                  </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;