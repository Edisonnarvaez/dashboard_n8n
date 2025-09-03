'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useNotifications, NotificationContainer } from '@/components/Notifications'

// Tipos para los datos reales
type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'

interface Booking {
  id: string
  customer: {
    name: string
    email: string
    phone: string
  }
  package: {
    name: string
    destination: string
  }
  agent: {
    name: string
  }
  numberOfTickets: number
  departureDate: string
  returnDate: string
  totalPrice: number
  status: BookingStatus
  chatId?: string
  callId?: string
  termsAccepted: boolean
  contractSent: boolean
  createdAt: string
  updatedAt: string
}

const mockBookings: Booking[] = [
  {
    id: '1',
    customer: {
      name: 'María González',
      email: 'maria.gonzalez@email.com',
      phone: '+57 300 123 4567'
    },
    package: {
      name: 'Plan Caribe Completo',
      destination: 'Cartagena'
    },
    agent: {
      name: 'Agente de Ventas'
    },
    numberOfTickets: 2,
    departureDate: '2024-02-15T10:00:00Z',
    returnDate: '2024-02-20T14:00:00Z',
    totalPrice: 2500000,
    status: 'CONFIRMED' as BookingStatus,
    chatId: 'CHAT_001',
    callId: 'CALL_001',
    termsAccepted: true,
    contractSent: true,
    createdAt: '2024-01-10T10:30:00Z',
    updatedAt: '2024-01-15T14:20:00Z'
  }
]

const statusColors: Record<BookingStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-blue-100 text-blue-800'
}

const statusLabels: Record<BookingStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  CANCELLED: 'Cancelado',
  COMPLETED: 'Completado'
}

export default function SeguimientoVentas() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const { notifications, removeNotification, showSuccess, showError } = useNotifications()

  // Función para cargar reservas optimizada con useCallback
  const loadBookings = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.append('status', statusFilter)
      if (searchTerm) params.append('search', searchTerm)

      const response = await fetch(`/api/bookings?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setBookings(data.bookings)
      } else {
        console.error('Error al cargar las reservas')
      }
    } catch (error) {
      console.error('Error fetching bookings:', error)
    } finally {
      setIsLoading(false)
    }
  }, [statusFilter, searchTerm])

  // Cargar reservas cuando cambien los filtros
  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  const fetchBookings = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.append('status', statusFilter)
      if (searchTerm) params.append('search', searchTerm)

      const response = await fetch(`/api/bookings?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setBookings(data.bookings)
      } else {
        showError('Error', 'No se pudieron cargar las reservas')
      }
    } catch (error) {
      console.error('Error fetching bookings:', error)
      showError('Error de Conexión', 'No se pudo conectar con el servidor')
    } finally {
      setIsLoading(false)
    }
  }

  // Filtrar reservas localmente también
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.package.destination.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === '' || booking.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        const result = await response.json()
        setBookings(prev => prev.map(booking => 
          booking.id === bookingId 
            ? { ...booking, status: newStatus as BookingStatus, updatedAt: new Date().toISOString() }
            : booking
        ))
        showSuccess('Estado Actualizado', `El estado de la reserva ha sido cambiado a ${statusLabels[newStatus as BookingStatus]}`)
      } else {
        showError('Error', 'No se pudo actualizar el estado de la reserva')
      }
    } catch (error) {
      console.error('Error updating booking status:', error)
      showError('Error de Conexión', 'No se pudo conectar con el servidor')
    }
  }

  const handleSearch = () => {
    fetchBookings()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Seguimiento de Ventas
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
          
          {/* Filtros y búsqueda */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                  placeholder="Nombre, email o destino..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  <option value="">Todos los estados</option>
                  <option value="PENDING">Pendiente</option>
                  <option value="CONFIRMED">Confirmado</option>
                  <option value="CANCELLED">Cancelado</option>
                  <option value="COMPLETED">Completado</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setStatusFilter('')
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors mr-2"
                >
                  Limpiar Filtros
                </button>
                <button
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Buscando...' : 'Buscar'}
                </button>
              </div>
            </div>
          </div>

          {/* Resumen */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">T</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Ventas
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {bookings.length}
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
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">C</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Confirmadas
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {bookings.filter(b => b.status === 'CONFIRMED').length}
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
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">P</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Pendientes
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {bookings.filter(b => b.status === 'PENDING').length}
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
                      <span className="text-white text-sm font-bold">$</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Ingresos
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {formatCurrency(bookings.reduce((sum, b) => sum + b.totalPrice, 0))}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de reservas */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {filteredBookings.length === 0 ? (
                <li className="px-6 py-8 text-center text-gray-500">
                  No se encontraron reservas con los filtros aplicados
                </li>
              ) : (
                filteredBookings.map((booking) => (
                  <li key={booking.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-lg font-medium text-gray-900 truncate">
                              {booking.customer.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {booking.customer.email} • {booking.customer.phone}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[booking.status]}`}>
                              {statusLabels[booking.status]}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-2 sm:flex sm:justify-between">
                          <div className="sm:flex">
                            <p className="flex items-center text-sm text-gray-500">
                              <span className="font-medium">{booking.package.name}</span>
                              <span className="mx-2">•</span>
                              <span>{booking.package.destination}</span>
                            </p>
                          </div>
                          <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                            <p>
                              {formatDate(booking.departureDate)} - {formatDate(booking.returnDate)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2 flex justify-between items-center">
                          <div className="text-sm text-gray-500">
                            <span>Valor: </span>
                            <span className="font-medium text-gray-900">
                              {formatCurrency(booking.totalPrice)}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <select
                              value={booking.status}
                              onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                              disabled={isLoading}
                              className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                              <option value="PENDING">Pendiente</option>
                              <option value="CONFIRMED">Confirmado</option>
                              <option value="CANCELLED">Cancelado</option>
                              <option value="COMPLETED">Completado</option>
                            </select>
                            
                            <button
                              onClick={() => {
                                // Aquí se implementará la funcionalidad de ver detalles
                                console.log('Ver detalles de reserva:', booking.id)
                              }}
                              className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                            >
                              Ver Detalles
                            </button>
                          </div>
                        </div>

                        <div className="mt-1 text-xs text-gray-400">
                          Creado: {formatDate(booking.createdAt)} • 
                          Última actualización: {formatDate(booking.updatedAt)}
                        </div>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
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
