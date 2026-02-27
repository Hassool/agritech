# Setup Guide: Plant Growth Monitoring Web App

Follow these steps to get the application running on your local machine.

## 1. Environment Variables
Create a `.env.local` file in the root directory and fill in the following values:

```env
# MongoDB Connection
MONGODB_URI=

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### How to get these values:
- **MongoDB**: Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
- **NextAuth Secret**: You can generate one using `openssl rand -base64 32`.
- **Cloudinary**: Create a free account at [Cloudinary](https://cloudinary.com/).

## 2. Installation
Install the dependencies (if you haven't already):
```bash
npm install
```

## 3. Running the App
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## 4. Admin Access
The system distinguishes between Admins and Users. 

### Method A: Automatic (First User)
The very first user to register on a fresh database will automatically be granted the **admin** role.

### Method B: Admin Secret
You can set an `ADMIN_SECRET` in your `.env.local`. When registering via the UI, if you provide this secret, the user will be created as an admin.

### Method C: Manual Script
You can promote any user or create a new admin using the provided script:
```bash
# Usage: node scripts/create-admin.js <name> <email> <password>
node scripts/create-admin.js "Admin Name" "admin@example.com" "your_secure_password"
```

