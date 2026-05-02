# 🚀 LUXE - Enterprise AI-Powered E-Commerce Platform

LUXE is a next-generation, high-fidelity e-commerce application built to demonstrate enterprise-level scalability and cutting-edge Artificial Intelligence capabilities. It goes beyond standard CRUD operations by integrating advanced **Generative AI, Voice Commerce, Visual Search, and Semantic RAG (Retrieval-Augmented Generation)**.

---

## 🏗️ System Architecture

### 1. Frontend Architecture
- **React.js (Vite):** The core UI framework for building fast, single-page application (SPA) experiences.
- **Redux Toolkit:** Used for robust global state management (Cart, Authentication, Shop, and Search slices).
- **Tailwind CSS & Radix UI:** For utility-first, premium, and highly responsive styling, including complex animations and glassmorphism.
- **Lucide React:** For clean, modern SVG iconography.
- **Web Speech API:** Powers the futuristic "Voice Commerce" feature.

### 2. Backend Architecture
- **Node.js & Express.js:** RESTful API architecture handling business logic, authentication, and AI routing.
- **MongoDB & Mongoose:** NoSQL database for flexible schemas (Users, Products, Orders, Cart).
- **MongoDB Atlas Vector Search:** Enables advanced Semantic/Contextual search via mathematical embeddings.
- **JSON Web Tokens (JWT) & bcryptjs:** Secure user authentication, session management, and password hashing.

### 3. Artificial Intelligence & Machine Learning Integration
- **Groq API (`llama-3.1-8b-instant`):** The lightning-fast brain behind the AI Chatbot and Smart Agents.
- **Groq Vision API (`llama-3.2-11b-vision-preview`):** Powers the Visual Image Search by analyzing user-uploaded photos.
- **@xenova/transformers:** Runs entirely locally on the Node backend to convert product text into 384-dimensional dense vectors (Embeddings) for the RAG architecture.

### 4. Third-Party Services
- **Cloudinary:** Used for secure, optimized image hosting and delivery (Product images).
- **PayPal SDK:** Secure payment gateway integration for real-time checkout flows.
- **Nodemailer:** Automated email delivery system for order confirmations and tracking.

---

## ✨ Key Features & Capabilities

### 🛍️ Core E-Commerce Features
- **Public Landing Page:** A conversion-optimized, unauthenticated storefront with modern animations and category browsing.
- **Authentication System:** Secure Login/Signup with split-screen premium UI, JWT-based session persistence, and a secure **Forgot/Reset Password** flow via email tokens.
- **Cart & Checkout:** Real-time cart synchronization, secure PayPal payment gateway, and order processing.
- **Order Tracking:** Users can view their order history and track the status of their purchases.
- **Admin Dashboard:** Full God-Mode access for admins to manage inventory, set up Flash Sales, and view **Live Store Stats** (Revenue, Active Products, Customers).

### 🤖 Advanced AI Features (The "Wow" Factor)

**1. Enterprise AI Chatbot (ReAct Agent)**
- Integrated directly into the main navigation header.
- It doesn't just chat; it executes *actions* (multi-step reasoning).
- **Capabilities:** Can search products, automatically add items to the user's cart, navigate them to checkout, and check order statuses.

**2. Voice Commerce (Bolkar Shopping) 🎙️**
- Users can click a microphone icon and simply speak their requirements (e.g., *"Mujhe winter ke liye ek achhi jacket dikhao"*).
- Converts Hindi/English speech to text and seamlessly feeds it to the AI for instant results.

**3. Visual Image Search (Vision AI) 📸**
- Users can upload an image from their device (e.g., a photo from Instagram or Google).
- The system uses Groq Vision AI to analyze the clothing in the image and extract descriptive keywords to find exact or similar matches in the database.

**4. Semantic Vector Search (RAG Implementation) 🧠**
- Replaces traditional "exact-match" Regex search.
- If a user searches for "warm clothes", the system mathematically matches it with "Jacket" using MongoDB Atlas Vector Search and Xenova embeddings, completely understanding the *intent* of the query.

**5. AI Product Q&A & Smart Summaries**
- Every product page has an AI capability that reads all the reviews and descriptions to give users a quick, easy-to-read summary of whether the product is worth buying.

**6. Smart Price Trend Predictor (Machine Learning Simulation) 📈**
- An enterprise-level feature that analyzes historical pricing data.
- Dynamically generates historical mock data for new products to simulate real-world market oscillations.
- Recommends users to either **"Buy Now"** or **"Wait for a better deal"** based on moving averages and trend trajectory.

---

## 🚀 How to Run Locally

1. **Clone the repository**
2. **Setup Environment Variables** (`.env` files for both frontend and server). You will need:
   - MongoDB URI
   - Groq API Key
   - Cloudinary Keys
   - PayPal Keys
3. **Install Dependencies:**
   - `cd server && npm install`
   - `cd fronted1/fronted2 && npm install`
4. **Run the Backend:** `cd server && npm run dev`
5. **Run the Frontend:** `cd fronted1/fronted2 && npm run dev`
6. **Access:** `http://localhost:5173`

---
*Built with ❤️ for a seamless, intelligent shopping experience.*
