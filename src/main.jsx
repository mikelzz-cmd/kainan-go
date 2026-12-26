import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App.jsx"
import PhotoPicker from "./components/PhotoPicker.jsx"
import "./index.css"

// Ang /photos ay pang-developer lang, sa npm run dev
const picking = import.meta.env.DEV && window.location.pathname === "/photos"

ReactDOM.createRoot(document.getElementById("root")).render(picking ? <PhotoPicker /> : <App />)