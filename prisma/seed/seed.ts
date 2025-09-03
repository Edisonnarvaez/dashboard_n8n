import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Crear usuario administrador
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dreamvacation.com' },
    update: {},
    create: {
      email: 'admin@dreamvacation.com',
      password: hashedPassword,
      name: 'Administrador',
      role: 'ADMIN',
    },
  })

  // Crear un agente de prueba
  const agentPassword = await bcrypt.hash('agent123', 12)
  
  const agent = await prisma.user.upsert({
    where: { email: 'agente@dreamvacation.com' },
    update: {},
    create: {
      email: 'agente@dreamvacation.com',
      password: agentPassword,
      name: 'Agente de Ventas',
      role: 'AGENT',
    },
  })

  // Crear algunos paquetes turísticos de ejemplo
  const packages = await Promise.all([
    prisma.travelPackage.upsert({
      where: { id: 'pkg-1' },
      update: {},
      create: {
        id: 'pkg-1',
        name: 'Caribe Completo',
        destination: 'Cartagena',
        description: 'Paquete completo a Cartagena con hotel 5 estrellas',
        basePrice: 2500000,
        duration: 5,
        nights: 4,
      },
    }),
    prisma.travelPackage.upsert({
      where: { id: 'pkg-2' },
      update: {},
      create: {
        id: 'pkg-2',
        name: 'San Andrés Paradise',
        destination: 'San Andrés',
        description: 'Experiencia paradisíaca en San Andrés con actividades acuáticas',
        basePrice: 3200000,
        duration: 7,
        nights: 6,
      },
    }),
    prisma.travelPackage.upsert({
      where: { id: 'pkg-3' },
      update: {},
      create: {
        id: 'pkg-3',
        name: 'Eje Cafetero Experience',
        destination: 'Eje Cafetero',
        description: 'Tour por el paisaje cultural cafetero con experiencias únicas',
        basePrice: 1800000,
        duration: 4,
        nights: 3,
      },
    }),
  ])

  // Crear algunos clientes de ejemplo
  const customers = await Promise.all([
    prisma.customer.upsert({
      where: { identificationNumber: '123456789' },
      update: {},
      create: {
        name: 'Juan Pérez',
        email: 'juan.perez@email.com',
        phone: '+57 300 123 4567',
        address: 'Calle 123 #45-67, Bogotá',
        identificationType: 'CC',
        identificationNumber: '123456789',
      },
    }),
    prisma.customer.upsert({
      where: { identificationNumber: '987654321' },
      update: {},
      create: {
        name: 'María García',
        email: 'maria.garcia@email.com',
        phone: '+57 301 987 6543',
        address: 'Carrera 10 #20-30, Medellín',
        identificationType: 'CC',
        identificationNumber: '987654321',
      },
    }),
  ])

  console.log('Datos de prueba creados:')
  console.log('- Admin:', admin)
  console.log('- Agent:', agent)
  console.log('- Packages:', packages.length)
  console.log('- Customers:', customers.length)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
