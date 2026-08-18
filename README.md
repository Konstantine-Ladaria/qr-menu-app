Markdown

# MenuApp: Multi-Tenant Restaurant Platform

A scalable, multi-tenant web application designed to host and manage digital menus for multiple restaurants from a single codebase. Built with modern Angular (v21) and powered by Firebase, this platform features dynamic routing, role-based administration, and native multilingual data support.

## ✨ Key Features

- **Multi-Tenant Architecture:** Dynamic routing (`/:restaurantSlug`) allows distinct restaurants (e.g., Askili, Khinkali House) to operate under a single application instance.
- **Role-Based Access Control (RBAC):** Secure authentication powered by Firebase Auth, differentiating between Super Admins (global access) and Restaurant Owners (slug-specific access).
- **Intuitive Admin Dashboard:** A dedicated management panel for authorized users to add, edit, delete, and reorder menu categories and dishes.
- **Multilingual Data Handling:** Seamless dual-language support for menu items, configured with Georgian (ka) as the default data structure, gracefully falling back to English (en).
- **Modern State Management:** Utilizes Angular Signals for highly reactive, glitch-free UI updates.
- **Lightweight Styling:** Fully styled using plain CSS for optimal performance and simplified maintenance without preprocessor overhead.

## 🛠️ Technology Stack

- **Frontend Framework:** Angular 21 (Standalone Components, Signals, Control Flow)
- **Styling:** Plain CSS
- **Authentication:** Firebase Auth
- **Hosting & Deployment:** Firebase Hosting
- **Routing:** Angular Router (Dynamic slug matching and Route Guards)

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/)
- [Angular CLI](https://github.com/angular/angular-cli) (`npm install -g @angular/cli`)
- [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`)

### Installation

1. **Clone the repository:**

```bash
   git clone <your-repository-url>
   cd demo-menu-app-slugs
```

2. Install dependencies:

```Bash
npm install
Development Server
```

3. Run the local development server:

```Bash
ng serve
Navigate to http://localhost:4200/. The application will automatically reload if you change any of the source files.
```

To test specific tenants, navigate directly to their slug (e.g., http://localhost:4200/askili).

## 🔐 Authentication & Roles

The application uses Route Guards (canActivate) to protect administrative areas.

Login Route: /:restaurantSlug/login

Admin Dashboard: /:restaurantSlug/admin

Roles:

Super Admin: Master account with access to manage all restaurant slugs.

Restaurant Owner: Restricted to managing the specific slug matching their registered Firebase email.

## 📦 Building and Deployment

This project is configured for deployment via Firebase Hosting.

Build the production bundle:

```Bash
ng build
```

Deploy to Firebase:

```Bash
firebase deploy
```

## 🧪 Testing

Unit Tests: Run ng test to execute tests via the Vitest runner.

End-to-End Tests: Run ng e2e (Requires configuring an e2e testing framework).
