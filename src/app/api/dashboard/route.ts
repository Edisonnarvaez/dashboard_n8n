import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Forzar renderizado dinámico
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Obtener estadísticas básicas
    const [
      totalBookings,
      totalCustomers,
      totalPackages,
      recentBookings,
      totalRevenue
    ] = await Promise.all([
      // Total de reservas
      prisma.booking.count(),
      
      // Total de clientes
      prisma.customer.count(),
      
      // Total de paquetes activos
      prisma.travelPackage.count({
        where: { isActive: true }
      }),
      
      // Reservas recientes (últimas 5)
      prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: { name: true, email: true }
          },
          package: {
            select: { name: true, destination: true }
          },
          agent: {
            select: { name: true }
          }
        }
      }),
      
      // Revenue total
      prisma.booking.aggregate({
        _sum: {
          totalPrice: true
        },
        where: {
          status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
      })
    ])

    // Calcular ventas del día actual
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayRevenue = await prisma.booking.aggregate({
      _sum: {
        totalPrice: true
      },
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow
        },
        status: { in: ['CONFIRMED', 'COMPLETED'] }
      }
    })

    // Clientes nuevos hoy
    const newCustomersToday = await prisma.customer.count({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      }
    })

    // Reservas pendientes
    const pendingBookings = await prisma.booking.count({
      where: {
        status: 'PENDING'
      }
    })

    const stats = {
      totalBookings,
      totalCustomers,
      totalPackages,
      pendingBookings,
      newCustomersToday,
      todayRevenue: todayRevenue._sum.totalPrice || 0,
      totalRevenue: totalRevenue._sum.totalPrice || 0,
      recentBookings
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
