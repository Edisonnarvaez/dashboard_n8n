import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Forzar renderizado dinámico
export const dynamic = 'force-dynamic'

// Crear nueva reserva
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const data = await request.json()
    const {
      customerData,
      packageData
    } = data

    // Crear o buscar cliente
    let customer = await prisma.customer.findUnique({
      where: { identificationNumber: customerData.identificationNumber }
    })

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          address: customerData.address || '',
          identificationType: customerData.identificationType,
          identificationNumber: customerData.identificationNumber,
        }
      })
    }

    // Crear o buscar paquete turístico
    let travelPackage = await prisma.travelPackage.findFirst({
      where: { 
        name: packageData.packageName,
        destination: packageData.destination
      }
    })

    if (!travelPackage) {
      travelPackage = await prisma.travelPackage.create({
        data: {
          name: packageData.packageName,
          destination: packageData.destination,
          description: `Paquete a ${packageData.destination} - ${packageData.nights} noches`,
          basePrice: packageData.totalPrice,
          duration: packageData.duration,
          nights: packageData.nights,
        }
      })
    }

    // Crear la reserva
    const booking = await prisma.booking.create({
      data: {
        customerId: customer.id,
        packageId: travelPackage.id,
        agentId: session.user.id,
        numberOfTickets: packageData.numberOfTickets,
        departureDate: new Date(packageData.departureDate + 'T' + packageData.departureTime),
        departureTime: packageData.departureTime,
        returnDate: new Date(packageData.returnDate + 'T' + packageData.returnTime),
        returnTime: packageData.returnTime,
        hotel: packageData.hotel,
        numberOfRooms: packageData.numberOfRooms,
        totalPrice: packageData.totalPrice,
        status: 'PENDING',
      },
      include: {
        customer: {
          select: { name: true, email: true, phone: true }
        },
        package: {
          select: { name: true, destination: true }
        },
        agent: {
          select: { name: true }
        }
      }
    })

    return NextResponse.json({ 
      success: true, 
      booking,
      message: 'Reserva creada exitosamente' 
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// Obtener todas las reservas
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
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let whereClause: any = {}

    // Filtro por estado
    if (status && status !== '') {
      whereClause.status = status
    }

    // Filtro por búsqueda
    if (search && search !== '') {
      whereClause.OR = [
        {
          customer: {
            name: {
              contains: search,
              mode: 'insensitive'
            }
          }
        },
        {
          customer: {
            email: {
              contains: search,
              mode: 'insensitive'
            }
          }
        },
        {
          package: {
            destination: {
              contains: search,
              mode: 'insensitive'
            }
          }
        }
      ]
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: {
          select: { name: true, email: true, phone: true }
        },
        package: {
          select: { name: true, destination: true }
        },
        agent: {
          select: { name: true }
        }
      }
    })

    return NextResponse.json({ bookings })

  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
