# CoachBook

CoachBook es una aplicación web full stack orientada a la gestión de reservas entre entrenadores personales y clientes.

El proyecto permite que los entrenadores publiquen su perfil profesional, creen servicios, definan su disponibilidad semanal y gestionen su agenda. Los clientes, por su parte, pueden explorar entrenadores, reservar sesiones y administrar sus reservas desde su panel personal.

## Tecnologías utilizadas

### Frontend
- Next.js
- React
- TypeScript
- React Bootstrap

### Backend
- Node.js
- Express
- TypeScript

### Base de datos
- MongoDB
- Mongoose

### Autenticación
- JWT (JSON Web Tokens)

## Funcionalidades principales

### Para entrenadores
- Registro e inicio de sesión
- Creación y edición de perfil profesional
- Gestión de servicios
- Configuración de disponibilidad semanal
- Visualización de agenda por fecha
- Consulta de reservas realizadas por clientes

### Para clientes
- Registro e inicio de sesión
- Exploración de entrenadores
- Visualización de perfiles y servicios
- Reserva de sesiones
- Gestión de reservas personales
- Cancelación de reservas

### Funcionalidades generales
- Sistema de roles (cliente / entrenador)
- Protección de rutas y endpoints
- Gestión de disponibilidad y generación de huecos
- Prevención de solapes en reservas
- Paneles diferenciados según el tipo de usuario

## Estructura del proyecto

coachbook/
├── apps/
│   ├── api/        # Backend con Express y TypeScript
│   └── web/        # Frontend con Next.js y TypeScript
├── README.md
└── .gitignore