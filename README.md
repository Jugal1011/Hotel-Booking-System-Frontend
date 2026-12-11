<h1 align="center"> 🏨 Hotel Booking System – Frontend </h1>

<p align="center">   A modern, responsive hotel booking application built with React, TypeScript, and Vite.   <br />   Integrated with a Spring Boot REST API backend. </p>

<p align="center">   <a href="[https://hotel-booking-system-frontend.vercel.app/](https://hotel-booking-system-frontend.vercel.app/)">🌐 Live Demo</a> •   <a href="[https://github.com/Jugal1011/Hotel-Booking-System](https://github.com/Jugal1011/Hotel-Booking-System)">⚙️ Backend Repository</a> •   <a href="[https://github.com/Jugal1011/Hotel-Booking-System-Frontend](https://github.com/Jugal1011/Hotel-Booking-System-Frontend)">💻 Frontend Repository</a></p>

---

## 📌 Overview

Hotel Booking System is a full-stack web application designed to provide a modern interface for hotel discovery and booking.

The frontend is developed using **React 19, TypeScript, and Vite**, with API communication handled through Axios. It integrates with a Spring Boot backend to connect the user interface with hotel booking services.

The application focuses on responsive design, component-based development, and seamless communication with backend REST APIs.

## ✨ Key Highlights

- **Modern UI:** Built with React 19 and TypeScript.
- **Responsive Interface:** Designed to work across desktop and mobile devices.
- **REST API Integration:** Communicates with Spring Boot backend services using Axios.
- **Client-side Routing:** Navigation handled using React Router.
- **Reusable Components:** Component-based frontend architecture.
- **Icon Library:** Lucide React for consistent interface icons.
- **Production Build:** Optimized using Vite.

## 🛠️ Tech Stack

| Technology     | Purpose                           |
| -------------- | --------------------------------- |
| React 19       | UI development                    |
| TypeScript     | Type safety                       |
| Vite 6         | Development server and build tool |
| Tailwind CSS 4 | Styling                           |
| Axios          | HTTP client and API integration   |
| React Router 7 | Client-side routing               |
| Lucide React   | Icons                             |
| Vercel         | Frontend deployment               |
| Spring Boot    | Backend REST APIs                 |

## 🏗️ Architecture

The application follows a frontend-backend architecture.

```text
             USER
               |
               ▼
      React Frontend
       (TypeScript)
               |
               ▼
        Axios HTTP Client
               |
               ▼
        REST API Layer
               |
               ▼
       Spring Boot Backend
               |
               ▼
          PostgreSQL
```

**Frontend:** Handles user interaction, navigation, and presentation.

**Backend:** Handles business logic, booking operations, API processing, and database communication.

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Jugal1011/Hotel-Booking-System-Frontend.git

cd Hotel-Booking-System-Frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

```env
# Backend URL for local Vite development proxy
VITE_BACKEND_URL=http://localhost:8080

# API base URL
VITE_API_BASE_URL=/api/v1
```

**Note:** Vite environment variables are embedded into the frontend bundle during the build process. Configure production environment variables before deploying.

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

### 6. Preview Production Build

```bash
npm run preview
```

## 📂 Project Structure

```text
Hotel-Booking-System-Frontend/
│
├── public/                  # Static assets
│
├── src/                     # Application source code
│
├── .env.example             # Environment configuration example
├── .gitignore               # Git ignore rules
├── index.html               # Application entry HTML
├── package.json             # Dependencies and scripts
├── package-lock.json        # Dependency lock file
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite configuration
├── vercel.json              # Vercel deployment configuration
│
└── README.md
```

## 🔗 Backend Integration

This frontend communicates with the Spring Boot backend through REST APIs.

**Backend Repository:**

[https://github.com/Jugal1011/Hotel-Booking-System](https://github.com/Jugal1011/Hotel-Booking-System)

The backend is responsible for server-side business logic, data persistence, and booking-related operations.

The frontend uses Axios for HTTP communication and a configurable API base URL to support local development and production deployment.

## 🌐 Deployment

The frontend is deployed using Vercel.

**Live Application:**
[https://hotel-booking-system-frontend.vercel.app/](https://hotel-booking-system-frontend.vercel.app/)

To deploy your own instance:

1. Fork or clone the repository.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Set the build command to `npm run build`.
5. Set the output directory to `dist`.
6. Deploy the application.

Ensure that the backend is deployed and accessible over HTTPS before connecting the production frontend.

## 🔮 Future Enhancements

- Advanced hotel search and filtering.
- Enhanced booking management interface.
- User profile and booking history.
- Improved loading states and error handling.
- Payment workflow integration.
- Enhanced mobile-first user experience.

## 👨‍💻 Author

**Jugal Rajan Soni**

Software Engineer | Backend Development | Full Stack Development

- GitHub: [https://github.com/Jugal1011](https://github.com/Jugal1011)
- LinkedIn: [https://www.linkedin.com/in/jugal-soni-8b7601415/](https://www.linkedin.com/in/jugal-soni-8b7601415/)
- Portfolio: [https://jugal-portfolio-website.vercel.app/](https://jugal-portfolio-website.vercel.app/)

---

<p align="center">
&#x20; ⭐ If you find this project interesting, consider giving it a star!
</p>

<p align="center">
&#x20; Built with ❤️ using React, TypeScript, and Spring Boot.
</p>
