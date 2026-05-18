# Smart Complaint & Service Management Platform

A robust, full-stack platform designed to streamline the process of logging, tracking, and resolving complaints and service requests. The system provides role-based access for Customers, Workers/Technicians, and Administrators, ensuring seamless communication and real-time updates.

## 🚀 Features

- **Multi-Role Authentication**: Secure login and registration for Customers, Workers, and Admins using JWT (JSON Web Tokens).
- **Complaint Management**: Customers can easily log new complaints, categorize them, and track their current status.
- **Worker Assignment**: Admins can assign incoming complaints to available workers based on category and priority.
- **Real-Time Notifications**: Integrated WebSockets provide instant, real-time updates on status changes and new assignments.
- **Interactive Dashboard**: Visual analytics and statistics showing resolution rates, active complaints, and worker performance.
- **Service Categories**: Dynamic management of complaint categories and sub-categories.

## 💻 Tech Stack

### Backend
- **Framework**: Spring Boot (Java 17+)
- **Security**: Spring Security with JWT Authentication
- **Database**: H2 Database (for local development) / SQL Database
- **Real-time Communication**: Spring WebSockets
- **Build Tool**: Maven

### Frontend
- **Framework**: React.js with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **State Management**: React Context API / Hooks
- **Icons & Assets**: Heroicons / React Icons

## 🛠️ Installation & Setup

### Prerequisites
- Java Development Kit (JDK) 17 or higher
- Node.js (v16+)
- Maven (or use the provided `mvnw` wrapper)

### 1. Clone the Repository
```bash
git clone https://github.com/Diyamaheshwari/Smart-Complaint-Service-Management-Platform-.git
cd Smart-Complaint-Service-Management-Platform-
```

### 2. Backend Setup
1. Open the project root directory.
2. Run the Spring Boot application using Maven:
```bash
./mvnw spring-boot:run
```
*The backend server will start on `http://localhost:8080`.*

### 3. Frontend Setup
1. Navigate to the frontend directory:
```bash
cd frontend
```
2. Install the dependencies:
```bash
npm install
```
3. Start the Vite development server:
```bash
npm run dev
```
*The frontend application will start on `http://localhost:5173`.*

## 📂 Project Structure

```
.
├── frontend/               # React.js application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application views (Dashboard, Complaints, etc.)
│   │   ├── services/       # API integration & WebSocket handlers
│   │   └── ...
├── src/                    # Spring Boot backend source code
│   ├── main/java/.../
│   │   ├── controller/     # REST API endpoints
│   │   ├── model/          # JPA Entities (User, Complaint, Category)
│   │   ├── repository/     # Data Access Layer
│   │   ├── security/       # JWT and Authentication filters
│   │   └── service/        # Business logic layer
└── pom.xml                 # Maven configuration
```

## 🔐 Default Credentials

(Update this section with any default seed data you have configured in `DataInitializer.java` for quick testing)
- **Admin**: admin@example.com / password123
- **User**: user@example.com / password123

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is licensed under the MIT License.
