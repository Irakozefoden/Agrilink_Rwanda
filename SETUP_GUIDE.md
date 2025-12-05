# Agrilink Rwanda - Implementation & Deployment Guide

## 📋 Quick Start

### What's Been Created
✅ **agrilink.html** - Complete marketplace UI with all sections
✅ **styles.css** - Fully responsive design (mobile-first)
✅ **app.js** - Complete application logic
✅ **firebase-config.js** - Firebase configuration template

---

## 🔧 Firebase Setup (CRITICAL STEP 1)

### Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" → Name it "AgrilinkRwanda"
3. Enable Google Analytics (optional)
4. Create project

### Get Firebase Credentials
1. In Firebase Console, click ⚙️ (Settings) → Project Settings
2. Scroll to "Your apps" section
3. Click "Web" icon (</> symbol)
4. Register app as "Agrilink Rwanda Web"
5. Copy the config object that looks like:
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyD...",
    authDomain: "agrilink-rwandan.firebaseapp.com",
    projectId: "agrilink-rwandan",
    storageBucket: "agrilink-rwandan.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123def456"
};
```

### Update firebase-config.js
Replace the placeholder values in `firebase-config.js` with your actual credentials

### Enable Firebase Services

#### 1. Authentication
1. Left sidebar → Authentication
2. Click "Get Started"
3. Enable these sign-in methods:
   - Email/Password
   - Google (optional)
   - Phone (optional for future feature)

#### 2. Firestore Database
1. Left sidebar → Firestore Database
2. Click "Create database"
3. Select region: **Africa (southafrica/eur3)** (closest to Rwanda)
4. Start in **Test mode** (change to Production later)

#### 3. Storage
1. Left sidebar → Storage
2. Click "Get Started"
3. Select same region as Firestore
4. Start in **Test mode**

---

## 📊 Firestore Database Structure

Create these collections automatically through the app, or manually create them:

### Collection: `users`
```
{
  uid: "firebase_uid",
  name: "Farmer Name",
  email: "farmer@example.com",
  phone: "+250788000000",
  userType: "vendor" | "buyer" | "supplier",
  district: "Kigali" | "Gicumbi" | "Musanze" | etc.,
  createdAt: timestamp,
  profileImage: "url",
  rating: 4.5,
  totalSales: 150,
  products: []
}
```

### Collection: `products`
```
{
  vendorId: "uid",
  vendorEmail: "vendor@example.com",
  name: "Irish Potatoes",
  category: "vegetables" | "fruits" | "grains" | "coffee" | "seeds",
  description: "Fresh potatoes from Musanze...",
  price: 750,
  quantity: 1000,
  createdAt: timestamp,
  rating: 4.8,
  sold: 45,
  image: "storage_url"
}
```

### Collection: `jobs`
```
{
  title: "Farm Worker Needed",
  type: "farm-work" | "seasonal" | "training" | "equipment",
  description: "We need experienced harvest workers...",
  salary: 100000,
  location: "Gicumbi" | "Musanze" | etc.,
  postedBy: "poster@example.com",
  createdAt: timestamp,
  applicants: ["user1@example.com", "user2@example.com"]
}
```

### Collection: `prices`
```
{
  crop: "Coffee (Arabica)",
  priceMin: 2800,
  priceMax: 3200,
  district: "Gicumbi",
  date: timestamp
}
```

---

## 🌐 Deployment Options

### Option 1: Firebase Hosting (RECOMMENDED)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize Firebase in your project directory
firebase init hosting

# Build and deploy
firebase deploy
```

### Option 2: Vercel (Fast & Easy)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Option 3: Netlify (Drag & Drop)
1. Go to [Netlify](https://netlify.com)
2. Drag and drop your project folder
3. Done!

### Option 4: GitHub Pages
1. Create GitHub repository
2. Push your files
3. Enable GitHub Pages in repository settings

---

## 🔒 Security Rules

### Firestore Security Rules
Go to Firestore → Rules → Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
      allow read: if true; // Public profile viewing
    }

    // Everyone can read products
    match /products/{document=**} {
      allow read: if true;
      allow write: if request.auth.uid == resource.data.vendorId;
      allow create: if request.auth != null;
    }

    // Jobs accessible to all, writable by poster
    match /jobs/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    // Prices readable by all
    match /prices/{document=**} {
      allow read: if true;
      allow write: if request.auth.token.admin == true;
    }
  }
}
```

### Storage Security Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /products/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /profiles/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth.uid == userId;
    }
  }
}
```

---

## 💳 Payment Integration (Flutterwave/MTN MoMo)

### Add Flutterwave to your app

#### 1. Update HTML (add to head):
```html
<script src="https://checkout.flutterwave.com/v3.js"></script>
```

#### 2. Add Payment Button to Product Card:
```html
<button class="btn-buy" onclick="makePayment('product_id', 750)">Pay 750 RWF - Gura nonaha</button>
```

#### 3. Add Payment Handler (add to app.js):
```javascript
function makePayment(productId, amount) {
    if (!currentUser) {
        alert('Please login first');
        openAuthModal();
        return;
    }

    FlutterWaveCheckout({
        public_key: "YOUR_FLUTTERWAVE_PUBLIC_KEY",
        tx_ref: "agl_" + Date.now(),
        amount: amount,
        currency: "RWF",
        payment_options: "card,mobilemoney",
        customer: {
            email: currentUser.email,
            name: currentUser.displayName || "Farmer"
        },
        meta: {
            product_id: productId
        },
        onwclosed: function() {
            console.log("Payment window closed");
        },
        oncomplete: function(response) {
            if (response.status === "successful") {
                recordPayment(productId, amount, response);
                showNotification('Payment successful! 🎉', 'success');
            }
        },
        onerror: function(error) {
            showNotification('Payment failed: ' + error.message, 'error');
        }
    });
}

function recordPayment(productId, amount, paymentData) {
    db.collection('orders').add({
        buyerId: currentUser.uid,
        buyerEmail: currentUser.email,
        productId: productId,
        amount: amount,
        status: "completed",
        paymentRef: paymentData.transaction_id,
        createdAt: new Date()
    });
}
```

---

## 📱 Mobile Optimization

The site is fully responsive. Test on:
- Chrome DevTools (F12) → Toggle device toolbar
- iPhone, iPad, Android devices

---

## 🚀 Launch Checklist (14 Days)

### Days 1-3: Setup
- [ ] Create Firebase project
- [ ] Get Firebase credentials
- [ ] Update firebase-config.js
- [ ] Enable Auth, Firestore, Storage
- [ ] Test login/registration locally

### Days 4-6: Payment
- [ ] Create Flutterwave account
- [ ] Get API keys
- [ ] Integrate payment buttons
- [ ] Test payments (test mode)

### Days 7-10: Sample Data
- [ ] Add 20+ sample products
- [ ] Create 5+ vendor accounts
- [ ] Post 10+ job listings
- [ ] Update daily crop prices

### Days 11-13: Testing
- [ ] Test on Chrome, Firefox, Safari
- [ ] Test on Android & iOS
- [ ] Test all buttons and forms
- [ ] Fix any bugs

### Day 14: Launch
- [ ] Deploy to Firebase Hosting / Vercel / Netlify
- [ ] Share link on Rwanda Farmers Facebook groups
- [ ] Get first vendors registered
- [ ] Monitor for issues

---

## 🇷🇼 Kinyarwanda Integration

The app has Kinyarwanda translations built in. Key phrases:

| English | Kinyarwanda |
|---------|------------|
| Become a Vendor | Tanga amakuru yawe nk'umucuruzi |
| Buy Now | Gura nonaha |
| Daily Prices | Igiciro cy'ubu |
| Farm Jobs | Akazi k'ubutaka |
| Connect, Sell, Grow | Guhuza, Gura, Kubita |

---

## 🌍 Regulations Compliance

✅ **PSTA5 (2025-2029)** - No fixed price controls
✅ **NAEB/RAB Export Certification** - Link to requirements
✅ **RDB Tax Incentives** - Display eligibility
✅ **Rwanda Data Protection Law** - Privacy policy (add to footer)
✅ **Climate-Smart Agriculture** - Promote certified farmers

---

## 📞 Support & Maintenance

### Common Issues

**Issue: Firebase not connecting**
- Check firebase-config.js has correct credentials
- Verify Firestore is enabled
- Check browser console for errors (F12)

**Issue: Images not uploading**
- Ensure Storage is enabled
- Check security rules allow writes
- Maximum file size: 5MB

**Issue: Payment not working**
- Verify Flutterwave keys are correct
- Test in sandbox mode first
- Check internet connection

### Monitoring
- Firebase Console → Firestore → Monitor usage
- Firebase Console → Authentication → Check users
- Firebase Console → Storage → Check file usage

---

## 💰 Monetization Tracking

Add to Firestore collection `platformMetrics`:
```javascript
{
  date: timestamp,
  totalSales: 1500000,
  commission5Percent: 75000,
  commission8Percent: 120000,
  vendorSubscriptions: 500000,
  jobPostings: 250000,
  totalRevenue: 845000
}
```

---

## 🔐 Admin Dashboard (Future)

To create an admin panel:
1. Add admin role to users collection
2. Create admin.html with custom rules access
3. Restrict to emails with @agrilink-admin domain

---

## 📈 Growth Plan

**Month 1:** 50 vendors, 1,000 products
**Month 3:** 200 vendors, 5,000 products, 50+ active jobs
**Month 6:** 500 vendors, 20,000+ products
**Year 1:** 2,000+ vendors, sustainable platform

---

## 📞 Contact & Support

For help:
1. Check Firebase documentation
2. Review Flutterwave docs
3. Test in browser console (F12)
4. Check network tab for API errors

---

**Version:** December 2025  
**Platform:** HTML5 + CSS3 + JavaScript + Firebase  
**Status:** Ready for Production

🌾 **Welcome to Agrilink Rwanda - From Seed to Market!** 🌾
