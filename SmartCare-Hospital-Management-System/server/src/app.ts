
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://polite-pixie-de4234.netlify.app',
    'https://smartcare-hospital-management.netlify.app'
  ],
  credentials: true
}));
