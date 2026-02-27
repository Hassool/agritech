# Plant Growth Monitoring Web App

The Plant Growth Monitoring Web App provides a complete digital system for recording, analyzing, and managing plant development over time. Its primary function is to allow administrators to create and manage trees by defining their static agricultural data such as species, soil type, irrigation system, and location.

## 🌟 Key Features

- **Dynamic Growth Tracking**: Administrators can periodically add growth records called "instants," which store dynamic measurements including height, width, health condition, leaf characteristics, notes, and images.
- **Chronological History**: The system automatically organizes these instants chronologically to build a structured growth history for each tree.
- **Visual Analytics**: Dynamic growth charts display measurements over time, enabling users to analyze plant development trends at a glance.
- **Data Portability**: Includes an Excel export feature, allowing growth data to be downloaded for further academic analysis, reporting, or statistical processing.
- **QR Code Integration**: Each tree is assigned a unique QR code, enabling quick field access through scanning.
- **User Engagement**: Users can search for trees, scan QR codes, view detailed growth histories, and interact by commenting on either the entire tree or specific instants.
- **Activity Monitoring**: Records user activity, maintaining a personal history of scanned or viewed trees.
- **Engagment Analysis**: Instant visit tracking is implemented for administrative monitoring and engagement analysis.

## 🛠️ Technology Stack

- **Framework**: Next.js 16+ (Turbopack)
- **Styling**: Tailwind CSS 4 (Vanilla CSS variables)
- **Database**: MongoDB (Mongoose)
- **Authentication**: NextAuth.js
- **Icons**: Lucide React
- **Charts**: Recharts
- **Media**: Cloudinary (Image Uploads)
- **Exports**: ExcelJS

## 🚀 Getting Started

1. **Clone the repository**
2. **Install dependencies**: `npm install`
3. **Configure environment**: Create `.env.local` with your MongoDB, NextAuth, and Cloudinary credentials (see `SETUP.md`).
4. **Run the dev server**: `npm run dev`
5. **Access the app**: [http://localhost:3000](http://localhost:3000)

---

Developed as a research-support tool to create a structured and efficient plant growth monitoring environment.
# agritech
