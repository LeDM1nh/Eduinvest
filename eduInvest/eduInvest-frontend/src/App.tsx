import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, theme } from 'antd'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import AdminDashboard from './pages/AdminDashboard'
import StudentDashboard from './pages/StudentDashboard'
import StockMarket from './pages/StockMarket'
import StockDetail from './pages/StockDetail'
import StockEdit from './pages/StockEdit'
import AddStock from './pages/AddStock'
import StockConfiguration from './pages/StockConfiguration'
import TradingHistory from './pages/TradingHistory'
import './App.css'

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#38576b',
          borderRadius: 8,
          fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        },
      }}
    >
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/student-dashboard" element={<StudentDashboard />} />
                <Route path="/stock-market" element={<StockMarket />} />
                <Route path="/stock/:stockId" element={<StockDetail />} />
                <Route path="/admin/stock/:stockId/edit" element={<StockEdit />} />
                <Route path="/admin/stock/:stockId/configuration" element={<StockConfiguration />} />
                <Route path="/admin/stock/add" element={<AddStock />} />
                <Route path="/trading-history" element={<TradingHistory />} />
                <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </ConfigProvider>
  )
}

export default App