import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Forzar renderizado dinámico
export const dynamic = 'force-dynamic'

// Actualizar estado de reserva
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const data = await request.json()
    const { status, chatId, callId, termsAccepted, contractSent } = data

    const booking = await prisma.booking.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(chatId !== undefined && { chatId }),
        ...(callId !== undefined && { callId }),
        ...(termsAccepted !== undefined && { termsAccepted }),
        ...(contractSent !== undefined && { contractSent }),
        updatedAt: new Date(),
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
      message: 'Reserva actualizada exitosamente' 
    })

  } catch (error) {
    console.error('Error updating booking:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// Obtener detalles de una reserva específica
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        customer: true,
        package: true,
        agent: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: 'Reserva no encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({ booking })

  } catch (error) {
    console.error('Error fetching booking:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
