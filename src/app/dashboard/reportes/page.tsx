'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useNotifications, NotificationContainer } from '@/components/Notifications'

interface ReportData {
  period: string
  totalRevenue: number
  avgTicketValue: number
  conversionRate: number
  totalBookings: number
  confirmedBookings: number
  salesByStatus: Array<{
    status: string
    count: number
    revenue: number
  }>
  salesByDestination: Array<{
    destination: string
    packageName: string
    bookings: number
    revenue: number
  }>
  salesByAgent: Array<{
    agentName: string
    bookings: number
    revenue: number
  }>
  monthlyTrends: Array<{
    month: string
    bookings: number
    revenue: number
  }>
}

export default function Reportes() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [period, setPeriod] = useState('month')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const { notifications, removeNotification, showError } = useNotifications()

  // Cargar reporte inicial una sola vez al montar el componente
  useEffect(() => {
    const loadInitialReport = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams()
        params.append('period', 'month')

        const response = await fetch(`/api/reports?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()
          setReportData(data.report)
        } else {
          console.error('Error al cargar el reporte inicial')
        }
      } catch (error) {
        console.error('Error generating initial report:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadInitialReport()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Solo se ejecuta una vez al montar el componente

  const generateReport = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('period', period)
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)

      const response = await fetch(`/api/reports?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setReportData(data.report)
      } else {
        showError('Error', 'No se pudo generar el reporte')
      }
    } catch (error) {
      console.error('Error generating report:', error)
      showError('Error de Conexión', 'No se pudo conectar con el servidor')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  const statusLabels: Record<string, string> = {
    PENDING: 'Pendiente',
    CONFIRMED: 'Confirmado',
    CANCELLED: 'Cancelado',
    COMPLETED: 'Completado'
  }

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    COMPLETED: 'bg-blue-100 text-blue-800'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Reportes y Análisis
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/dashboard"
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                ← Volver al Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          
          {/* Filtros de período */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Período de Análisis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Período Predefinido
                </label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="day">Último día</option>
                  <option value="week">Última semana</option>
                  <option value="month">Último mes</option>
                  <option value="year">Último año</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha Inicio (Opcional)
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha Fin (Opcional)
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={generateReport}
                  disabled={isLoading}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isLoading ? 'Generando...' : 'Generar Reporte'}
                </button>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Generando reporte...</p>
            </div>
          ) : reportData ? (
            <>
              {/* Métricas principales */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">$</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Ingresos Totales
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {formatCurrency(reportData.totalRevenue)}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">₦</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Valor Promedio
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {formatCurrency(reportData.avgTicketValue)}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">%</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Tasa Conversión
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {formatPercentage(reportData.conversionRate)}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">#</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Total Reservas
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {reportData.totalBookings}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Ventas por estado */}
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Ventas por Estado
                  </h3>
                  <div className="space-y-3">
                    {reportData.salesByStatus.map((item) => (
                      <div key={item.status} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[item.status]}`}>
                            {statusLabels[item.status]}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {item.count} reservas
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatCurrency(item.revenue)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ventas por destino */}
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Ventas por Destino
                  </h3>
                  <div className="space-y-3">
                    {reportData.salesByDestination.slice(0, 5).map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {item.destination}
                          </div>
                          <div className="text-sm text-gray-500">
                            {item.packageName}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {item.bookings} reservas
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatCurrency(item.revenue)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ventas por agente */}
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Rendimiento por Agente
                  </h3>
                  <div className="space-y-3">
                    {reportData.salesByAgent.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-900">
                          {item.agentName}
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {item.bookings} reservas
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatCurrency(item.revenue)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tendencias mensuales */}
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Tendencias Mensuales
                  </h3>
                  <div className="space-y-3">
                    {reportData.monthlyTrends.slice(-6).map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(item.month).toLocaleDateString('es-CO', { 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {item.bookings} reservas
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatCurrency(Number(item.revenue))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">Selecciona un período y genera un reporte</p>
            </div>
          )}
        </div>
      </div>

      {/* Contenedor de notificaciones */}
      <NotificationContainer 
        notifications={notifications} 
        onClose={removeNotification} 
      />
    </div>
  )
}
