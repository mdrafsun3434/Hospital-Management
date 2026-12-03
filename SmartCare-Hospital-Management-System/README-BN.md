# SmartCare – Hospital Management System (Starter Project)

এটি তোমার SmartCare project-এর **working MVP starter**। Project specification অনুযায়ী Next.js + TypeScript frontend এবং Node.js + Express + TypeScript + MongoDB Atlas backend রাখা হয়েছে।

## কী কী আছে
- Responsive public homepage
- Patient registration ও login
- JWT authentication এবং backend role middleware
- Admin/Doctor/Patient/Receptionist/Pharmacist/Laboratory role structure
- Department, Doctor, Patient ও Appointment-এর basic API
- Dashboard starter UI
- MongoDB connection, validation, error handler, Helmet, CORS, rate limit
- Demo seed script (ডেমো admin account)

> এটি শিক্ষামূলক starter, production hospital software নয়। শুধু dummy data ব্যবহার করবে। বাস্তব রোগীর তথ্য ব্যবহার করবে না।

## 1. প্রয়োজন
- Node.js LTS
- VS Code
- MongoDB Atlas account

## 2. Backend চালু
VS Code-এ `server` folder খুলে Terminal-এ:

```bash
npm install
```

`server/.env.example` ফাইলটি কপি করে `.env` নাম দাও। `.env`-এ নিজের MongoDB Atlas connection string বসাও:

```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/smartcare?retryWrites=true&w=majority
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:3000
```

তারপর:

```bash
npm run seed
npm run dev
```

Backend check: http://localhost:5000/api/v1/health

Seed admin:
- Email: `admin@smartcare.local`
- Password: `Admin12345!`

প্রথম login-এর পর demo password পরিবর্তন করার ব্যবস্থা যোগ করবে। Public registration দিয়ে কেউ Admin/Doctor role নিতে পারবে না।

## 3. Frontend চালু
নতুন Terminal খুলে `client` folder-এ:

```bash
npm install
```

`client/.env.local.example` কপি করে `.env.local` নাম দাও। আপাতত default API URL ঠিক আছে:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

তারপর:

```bash
npm run dev
```

Open: http://localhost:3000

## 4. দুইটি server চালাতে হবে
- Backend: port 5000
- Frontend: port 3000

দুইটি Terminal আলাদা রাখবে।

## 5. গুরুত্বপূর্ণ
- `.env` / `.env.local` GitHub-এ upload করবে না।
- MongoDB Atlas-এ Database User তৈরি করবে এবং Network Access-এ নিজের IP allow করবে।
- Atlas password-এ `@`, `#`, `/` ইত্যাদি থাকলে connection string-এ URL encode করতে হয়।
- JWT secret অবশ্যই বদলাবে।
- এখনো payment gateway, file upload, email, advanced audit, pharmacy stock batch transaction, lab report verification এবং production-grade security সম্পূর্ণ করা হয়নি।
- Appointment slot double-booking prevention-এর production-grade atomic implementation এখনো যোগ করতে হবে।

## 6. শেখার ক্রম
1. Backend health endpoint ও database connection বুঝবে।
2. Register/Login API বুঝবে।
3. Doctor/Department API বুঝবে।
4. Frontend থেকে API call করবে।
5. Appointment workflow সম্পূর্ণ করবে।
6. তারপর prescription, billing, pharmacy, lab, admission module যোগ করবে।

প্রতিটি ফাইল নিজে পড়ে বোঝার চেষ্টা করবে। Viva-তে নিজের project-এর code ব্যাখ্যা করতে পারা জরুরি।
