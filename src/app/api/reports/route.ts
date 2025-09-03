import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Forzar renderizado dinámico
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'month' // day, week, month, year
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Calcular fechas según el período
    let dateFilter: any = {}
    const now = new Date()
    
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      }
    } else {
      switch (period) {
        case 'day':
          const today = new Date()
          today.setHours(0, 0, 0, 0)
          const tomorrow = new Date(today)
          tomorrow.setDate(tomorrow.getDate() + 1)
          dateFilter = {
            createdAt: {
              gte: today,
              lt: tomorrow
            }
          }
          break
        case 'week':
          const weekAgo = new Date()
          weekAgo.setDate(weekAgo.getDate() - 7)
          dateFilter = {
            createdAt: {
              gte: weekAgo
            }
          }
          break
        case 'month':
          const monthAgo = new Date()
          monthAgo.setMonth(monthAgo.getMonth() - 1)
          dateFilter = {
            createdAt: {
              gte: monthAgo
            }
          }
          break
        case 'year':
          const yearAgo = new Date()
          yearAgo.setFullYear(yearAgo.getFullYear() - 1)
          dateFilter = {
            createdAt: {
              gte: yearAgo
            }
          }
          break
      }
    }

    // Obtener estadísticas avanzadas
    const [
      totalRevenue,
      salesByStatus,
      salesByDestination,
      salesByAgent,
      monthlyTrends,
      avgTicketValue,
      conversionRate
    ] = await Promise.all([
      // Ingresos totales
      prisma.booking.aggregate({
        _sum: { totalPrice: true },
        where: { 
          ...dateFilter,
          status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
      }),

      // Ventas por estado
      prisma.booking.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { totalPrice: true },
        where: dateFilter
      }),

      // Ventas por destino
      prisma.booking.groupBy({
        by: ['packageId'],
        _count: { id: true },
        _sum: { totalPrice: true },
        where: {
          ...dateFilter,
          status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
      }),

      // Ventas por agente
      prisma.booking.groupBy({
        by: ['agentId'],
        _count: { id: true },
        _sum: { totalPrice: true },
        where: {
          ...dateFilter,
          status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
      }),

      // Tendencias mensuales (últimos 12 meses)
      prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('month', "createdAt") as month,
          COUNT(*)::int as bookings,
          SUM("totalPrice")::bigint as revenue
        FROM "bookings" 
        WHERE "createdAt" >= NOW() - INTERVAL '12 months'
          AND "status" IN ('CONFIRMED', 'COMPLETED')
        GROUP BY DATE_TRUNC('month', "createdAt")
        ORDER BY month ASC
      `,

      // Valor promedio por ticket
      prisma.booking.aggregate({
        _avg: { totalPrice: true },
        where: {
          ...dateFilter,
          status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
      }),

      // Tasa de conversión (confirmados vs totales)
      Promise.all([
        prisma.booking.count({ where: dateFilter }),
        prisma.booking.count({ 
          where: { 
            ...dateFilter, 
            status: { in: ['CONFIRMED', 'COMPLETED'] }
          }
        })
      ])
    ])

    // Obtener información de paquetes para los destinos
    const packageDetails = await prisma.travelPackage.findMany({
      where: {
        id: {
          in: salesByDestination.map(sale => sale.packageId)
        }
      },
      select: {
        id: true,
        name: true,
        destination: true
      }
    })

    // Obtener información de agentes
    const agentDetails = await prisma.user.findMany({
      where: {
        id: {
          in: salesByAgent.map(sale => sale.agentId)
        }
      },
      select: {
        id: true,
        name: true
      }
    })

    // Formatear datos para los gráficos
    const salesByDestinationFormatted = salesByDestination.map(sale => {
      const packageInfo = packageDetails.find(pkg => pkg.id === sale.packageId)
      return {
        destination: packageInfo?.destination || 'Desconocido',
        packageName: packageInfo?.name || 'Desconocido',
        bookings: sale._count.id,
        revenue: sale._sum.totalPrice || 0
      }
    })

    const salesByAgentFormatted = salesByAgent.map(sale => {
      const agentInfo = agentDetails.find(agent => agent.id === sale.agentId)
      return {
        agentName: agentInfo?.name || 'Desconocido',
        bookings: sale._count.id,
        revenue: sale._sum.totalPrice || 0
      }
    })

    const conversionRateCalculated = conversionRate[0] > 0 
      ? (conversionRate[1] / conversionRate[0]) * 100 
      : 0

    const reportData = {
      period,
      totalRevenue: totalRevenue._sum.totalPrice || 0,
      avgTicketValue: avgTicketValue._avg.totalPrice || 0,
      conversionRate: conversionRateCalculated,
      salesByStatus: salesByStatus.map(sale => ({
        status: sale.status,
        count: sale._count.id,
        revenue: sale._sum.totalPrice || 0
      })),
      salesByDestination: salesByDestinationFormatted,
      salesByAgent: salesByAgentFormatted,
      monthlyTrends: monthlyTrends,
      totalBookings: conversionRate[0],
      confirmedBookings: conversionRate[1]
    }

    return NextResponse.json({ report: reportData })

  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
