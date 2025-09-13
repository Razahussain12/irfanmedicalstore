# 🏥 Irfan Pharmacy Desktop App

A comprehensive pharmacy management system built with **MERN Stack + Electron** featuring offline-first functionality.

## ✨ Features

### 🔐 **Authentication & Security**
- Role-based access control (Admin/Salesman)
- JWT authentication with secure token management
- Input validation and sanitization

### 📦 **Inventory Management**
- packing system: Box → Strips → Tablets
- packing system: Box → bottles
- packing system: Box → packets
- packing system: Box → Strips → injections
- packing system: Box → drips 
- packing system: Box → Strips → capules
- packing system: Box → bottle 
- packing system: Box → itmes 



- Auto-calculation of stock levels
- Low stock & expiry notifications
- Search and filter capabilities
- Batch tracking with expiry dates

### 💰 **Billing System**
- Multi-unit sales (Box/Strip/Tablet level,drips,bottles,injections,itmes,capules)
- Real-time stock validation
- Printable bills with customer details
- Doctor/Room/Patient assignment
- Multiple payment methods

### 🔄 **Return Management**
- Generate return bills linked to original sales
- Automatic inventory adjustment
- Refund tracking and reporting

### 📊 **Analytics & Reporting**
- Revenue reports (Daily/Weekly/Monthly/Yearly)
- Sales analytics by salesman
- Top-selling medicines
- Dashboard with key metrics

### 🌐 **Offline-First Architecture**
- Works completely offline using localStorage
- Automatic sync when internet reconnects
- Conflict resolution for data synchronization
- Real-time online/offline status

### 🖥️ **Desktop Features**
- Native desktop application with Electron
- System tray notifications
- Keyboard shortcuts
- Auto-updater support
- Print integration

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite + Material UI
- **Backend**: Node.js + Express + MongoDB
- **Desktop**: Electron
- **State Management**: Redux Toolkit
- **Authentication**: JWT
- **Database**: MongoDB with Mongoose
- **Styling**: Material UI + Emotion

## 📁 Project Structure

```
irfan-pharmacy-desktop/
├── backend/                 # Node.js API server
│   ├── models/             # Database schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth & validation
│   └── server.js           # Express server
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── store/          # Redux store & slices
│   │   └── services/       # API services
│   └── dist/               # Built frontend
└── electron/               # Desktop app wrapper
    ├── main.js             # Electron main process
    ├── preload.js          # Secure IPC bridge
    └── assets/             # App icons & resources
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd irfan-pharmacy-desktop
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Desktop App (Optional)
```bash
cd electron
npm install
npm start
```

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/irfan_pharmacy
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:5000/api
```

## 👥 Default Users

**Admin Account**
- Username: `admin`
- Password: `password`
- Access: Full system control

**Salesman Account**
- Username: `salesman` 
- Password: `password`
- Access: Sales & inventory view only

## 📱 Usage

### 🏪 **For Pharmacy Owners (Admin)**
1. **Inventory Management**: Add medicines with complex packing details
2. **User Management**: Create salesman accounts
3. **Analytics**: View comprehensive reports and analytics
4. **Stock Monitoring**: Track low stock and expiry alerts

### 💼 **For Salesmen**
1. **Billing**: Create bills with multi-unit sales
2. **Returns**: Process customer returns
3. **Stock Check**: View current inventory levels
4. **Notifications**: Receive stock and expiry alerts

### 🔄 **Offline Mode**
- All operations work offline
- Data stored in browser localStorage
- Automatic sync when internet returns
- Visual indicators for sync status

## 🏗️ Architecture Highlights

### **Packing Logic**
```javascript
// Example: Paracetamol
1 Box = 3 Strips × 10 Tablets = 30 Tablets
// Can sell: 2 Boxes, 5 Strips, or 15 Tablets
// Stock automatically calculated and deducted
```

### **Offline Sync**
```javascript
// Offline transactions stored locally
localStorage.setItem('pendingBills', JSON.stringify(bills))

// Auto-sync when online
if (navigator.onLine) {
  await syncOfflineData()
}
```

### **Role-Based Access**
```javascript
// Admin routes
/analytics, /users, /inventory (full CRUD)

// Salesman routes  
/billing, /returns, /inventory (read-only)
```

## 🔮 Future Enhancements

- [ ] Barcode scanning integration
- [ ] SMS notifications for customers
- [ ] Advanced reporting with charts
- [ ] Multi-location support
- [ ] Supplier management
- [ ] Purchase order management

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Email: support@irfanpharmacy.com

---

**Built with ❤️ for modern pharmacy management**
