import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const API = process.env.BACKEND_URL || 'http://localhost:4000';

async function run() {
  const { data: sensors } = await axios.get<Array<{ id: string }>>(`${API}/api/sensors`);
  setInterval(async () => {
    for (const s of sensors) {
      const value = Math.floor(Math.random() * 100);
      await axios.post(`${API}/api/readings`, { sensorId: s.id, value });
      console.log(`sent ${value} to sensor ${s.id}`);
    }
  }, 5000);
}

run().catch(console.error);