import React from "react";
import "./App.css";
import Dashboard from "./pages/dashboard"; // Import your new Dashboard component
import './index.css';

// this is the root react component
function App() {
  return (
    <div className="App">
      <Dashboard />
    </div>
  );
}

export default App;