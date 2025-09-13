import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { verifyToken } from './store/slices/authSlice'
import { setOnlineStatus, syncOfflineData } from './store/slices/offlineSlice'

// Components
import Login from './components/Auth/Login'
import ProtectedRoute from './components/Auth/ProtectedRoute'
import Layout from './components/Layout/Layout'
import { Dashboard } from './components/Dashboard/Dashboard'
import InventoryList from './components/Inventory/InventoryList'
import BillingSystem from './components/Billing/BillingSystem'
import Analytics from './components/Analytics/Analytics'
import NotificationsList from './components/Notifications/NotificationsList'
import ReturnsList from './components/Returns/ReturnsList'
import UserManagement from './components/Users/UserManagement'
import StockAdjustmentsList from './components/StockAdjustments/StockAdjustmentsList'
import SplashScreen from './components/Common/SplashScreen'
import LoadingScreen from './components/Common/LoadingScreen'
import './App.css'
import { Box } from '@mui/material'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, loading: authLoading } = useSelector((state) => state.auth)
  const { isOnline } = useSelector((state) => state.offline)
  const [showSplash, setShowSplash] = useState(true)
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    const initializeApp = async () => {
      // Show splash screen for minimum 2 seconds
      const splashTimer = setTimeout(() => {
        setShowSplash(false)
      }, 2000)

      try {
        // Check authentication on app load
        if (localStorage.getItem('token')) {
          await dispatch(verifyToken())
        }

        // Check online status
        dispatch(setOnlineStatus(navigator.onLine))

        // Listen for online/offline events
        const handleOnline = () => {
          dispatch(setOnlineStatus(true))
          dispatch(syncOfflineData())
        }
        const handleOffline = () => dispatch(setOnlineStatus(false))

        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOffline)

        // If app starts already online, trigger sync
        if (navigator.onLine) {
          dispatch(syncOfflineData())
        }

        // Cleanup function
        return () => {
          clearTimeout(splashTimer)
          window.removeEventListener('online', handleOnline)
          window.removeEventListener('offline', handleOffline)
        }
      } catch (error) {
        console.error('App initialization error:', error)
      } finally {
        setIsInitializing(false)
      }
    }

    initializeApp()
  }, [dispatch])

  // Show splash screen
  if (showSplash) {
    return <SplashScreen />
  }

  // Show loading screen while initializing
  if (isInitializing || authLoading) {
    return (
      <LoadingScreen 
        message="Initializing application..."
        isConnecting={true}
      />
    )
  }

  return (
    <Box sx={{ 
      width: '100%', 
      height: 'auto',
      minHeight: '100vh',
      overflow: 'visible',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/inventory" 
          element={
            <ProtectedRoute>
              <Layout>
                <InventoryList />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/billing" 
          element={
            <ProtectedRoute>
              <Layout>
                <BillingSystem />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/analytics" 
          element={
            <ProtectedRoute>
              <Layout>
                <Analytics />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/notifications" 
          element={
            <ProtectedRoute>
              <Layout>
                <NotificationsList />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/returns" 
          element={
            <ProtectedRoute>
              <Layout>
                <ReturnsList />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <Layout>
                <UserManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/stock-adjustments" 
          element={
            <ProtectedRoute>
              <Layout>
                <StockAdjustmentsList />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/" 
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
          } 
        />
      </Routes>
    </Box>
  )
}

export default App