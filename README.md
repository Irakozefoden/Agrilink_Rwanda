# 🌾 Agrilink Rwanda - Agricultural Marketplace Platform

**From Seed to Market – Connect, Sell, Grow**

A modern, fully-functional HTML/CSS/JavaScript agricultural marketplace platform for Rwanda, built with Firebase backend.

## ✨ Key Features

### 🛒 Marketplace
- Browse and search agricultural products
- Real-time inventory management
- Product filtering by category
- Vendor profiles and ratings
- Direct vendor contact via WhatsApp

### 👨‍🌾 Vendor Dashboard
- Add and manage products
- Track sales and earnings
- View customer inquiries
- Monitor performance metrics

### 💼 Job Listings
- Post farm job opportunities
- Browse available positions
- Apply for jobs
- Share opportunities on social media

### 📊 Daily Crop Prices
- Real-time market prices (RWF/kg)
- District-specific pricing
- Price history tracking
- Market trend analysis

### 👥 Vendor Network
- Browse featured vendors
- Filter by location and specialty
- View vendor ratings and reviews
- Contact vendors directly

### 🔐 Authentication & Security
- Email/password registration
- User roles (Vendor, Buyer, Supplier)
- Secure Firestore database
- Data protection compliance

### 🌐 Multi-Language Support
- English
- Kinyarwanda (with authentic phrases)
- Swahili

### 📱 Responsive Design
- Works on desktop, tablet, mobile
- Mobile-first design approach
- Touch-friendly interface

---

## 🚀 Quick Start

### 1. Clone/Download Files
```bash
git clone <repository-url>
cd AgrilinkRwanda
```

### 2. Setup Firebase
1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Copy your credentials
3. Paste them in `firebase-config.js`

### 3. Run Locally
```bash
# Using Python (built-in server)
python -m http.server 8000

# Or using Node.js
npx http-server
```

Then open `http://localhost:8000` in your browser.

### 4. Deploy
See `SETUP_GUIDE.md` for detailed deployment instructions (Firebase Hosting, Vercel, Netlify, etc.)

---

## 📁 Project Structure

```
AgrilinkRwanda/
├── agrilink.html           # Main HTML structure
├── styles.css              # Complete styling & responsive design
├── app.js                  # Application logic & Firebase integration
├── firebase-config.js      # Firebase configuration (UPDATE THIS)
├── SETUP_GUIDE.md         # Detailed setup & deployment guide
└── README.md              # This file
```

---

## 🔧 Configuration

### Firebase Setup (CRITICAL)
1. Get your Firebase credentials
2. Replace placeholder values in `firebase-config.js`:
```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### Payment Integration (Optional)
To enable Flutterwave payments:
1. Create account at [flutterwave.com](https://flutterwave.com)
2. Get your public key
3. Add payment integration (see SETUP_GUIDE.md)

---

## 💡 Usage

### As a Buyer
1. Click "Start Shopping"
2. Search or filter products
3. View vendor details
4. Contact vendors via WhatsApp or buy directly
5. Check daily crop prices

### As a Vendor
1. Register with "Vendor" role
2. Click "Become a Vendor"
3. Add products with descriptions & pricing
4. Manage inventory
5. Track earnings

### As a Supplier
1. Register with "Supplier" role
2. Post products for bulk buyers
3. Reach hotel chains, schools, exporters
4. Manage orders

### Posting Jobs
1. Click "Post a Job"
2. Fill in job details
3. Set location and salary
4. Share opportunity

---

## 🇷🇼 Rwanda Compliance

✅ Follows Rwanda Data Protection Law
✅ Supports NAEB/RAB export certification
✅ Highlights RDB tax incentives
✅ Promotes Climate-Smart Agriculture
✅ No fixed price controls (PSTA5 2025-2029)

---

## 💰 Monetization Model

- **5-8% commission** on every sale
- **100,000 RWF/month** featured vendor subscription
- **50,000 RWF** job posting fee
- **Banner advertising** from ag-tech companies

---

## 🎨 Design Features

- **Green color scheme** (#2ecc71) - represents agriculture
- **Modern, clean interface** - easy to use
- **Responsive grid layouts** - adapts to all screens
- **Smooth animations** - professional feel
- **Accessibility** - works for all users

---

## 🔒 Security

- **Email/password authentication** via Firebase
- **Firestore security rules** - user data protection
- **HTTPS only** - secure data transmission
- **Input validation** - prevents malicious data
- **Rate limiting** - prevents abuse

---

## 📊 Database Structure

### Collections
- **users** - Vendor, buyer, and supplier profiles
- **products** - Agricultural products listings
- **jobs** - Job opportunities
- **prices** - Daily crop market prices
- **orders** - Purchase history

See `SETUP_GUIDE.md` for detailed schema.

---

## 📞 Support

1. **Local Testing Issues:**
   - Check Firebase credentials
   - Open browser console (F12)
   - Check Network tab for errors

2. **Deployment Issues:**
   - See detailed SETUP_GUIDE.md
   - Check Firebase console logs
   - Verify Firestore rules

3. **Feature Requests:**
   - Message via WhatsApp (see footer)
   - Or add issues to GitHub

---

## 🚀 Roadmap

### Phase 1 (Complete)
- ✅ Marketplace UI
- ✅ Authentication
- ✅ Product listings
- ✅ Vendor dashboard

### Phase 2 (Ready)
- ⏳ Payment integration (Flutterwave)
- ⏳ Email notifications
- ⏳ SMS alerts

### Phase 3 (Planned)
- Mobile app (React Native)
- AI price predictions
- Loan marketplace
- Transport services
- Insurance products

---

## 📝 License

Open source for Rwanda agricultural development.

---

## 👥 Contributors

Built for Rwandan farmers, suppliers, and buyers.

---

## 📈 Success Metrics

- Number of active vendors
- Product listings growth
- Daily transaction volume
- User engagement rate
- Commission revenue

---

## 🌍 Reach

Target Markets:
- Kigali & surrounding areas (Phase 1)
- All Rwanda districts (Phase 2)
- East Africa (Phase 3)

---

**Version:** December 2025  
**Status:** Production Ready  
**Last Updated:** December 4, 2025

---

## 🎯 14-Day Launch Plan

**Days 1-3:** Firebase setup & configuration
**Days 4-6:** Payment integration
**Days 7-10:** Add sample products & test
**Days 11-13:** Bug fixes & optimization
**Day 14:** Official launch! 🎉

---

**🌾 From Seed to Market - Let's grow Rwanda's agriculture together! 🌾**

For detailed setup instructions, see `SETUP_GUIDE.md`
