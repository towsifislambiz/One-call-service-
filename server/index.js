// ===============================================================
// ONE CALL SERVICE BANGLADESH — NODE.JS / EXPRESS BACKEND SERVER
// ===============================================================
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

// In-memory / Sync cache for server operations
let serverBookings = [
  {
    id: 'OCS-8841',
    customerName: 'তানভীর মাহমুদ',
    customerPhone: '01712345678',
    customerAddress: 'বাড়ি #১২, রোড #৪, সেক্টর #৩, উত্তরা, ঢাকা',
    area: 'উত্তরা (Uttara)',
    serviceId: 'elec-ac-jetwash',
    serviceName: 'এসি ইনস্টলেশন ও মাস্টার জেট ওয়াশ সার্ভিস',
    category: 'home-repair',
    date: '2026-11-26',
    timeSlot: 'সকাল ৯:০০ - ১১:০০',
    paymentMethod: 'cod',
    paymentStatus: 'unpaid',
    status: 'pending',
    assignedStaffId: null,
    servicePrice: 990,
    areaCharge: 60,
    discount: 0,
    total: 1050,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'OCS-8840',
    customerName: 'রাবেয়া সুলতানা',
    customerPhone: '01899887766',
    customerAddress: 'ফ্ল্যাট ৪বি, ব্লক সি, বনানী, ঢাকা',
    area: 'বনানী (Banani)',
    serviceId: 'emg-medicine',
    serviceName: 'জরুরি প্রেসক্রিপশন ওষুধ ও ফার্স্ট এইড ডেলিভারি',
    category: 'emergency-delivery',
    date: '2026-11-25',
    timeSlot: 'যেকোনো সময় (জরুরি)',
    paymentMethod: 'bkash',
    paymentStatus: 'paid',
    status: 'assigned',
    assignedStaffId: 'staff-02',
    servicePrice: 150,
    areaCharge: 80,
    discount: 0,
    total: 230,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'OCS-8839',
    customerName: 'মেহেদী হাসান',
    customerPhone: '01755443322',
    customerAddress: 'প্লট ৮, রোড ২, মিরপুর ১০, ঢাকা',
    area: 'মিরপুর (Mirpur)',
    serviceId: 'veh-bike-servicing',
    serviceName: 'মোটরসাইকেল ফুল মাস্টার সার্ভিসিং ও অয়েল চেঞ্জ',
    category: 'vehicle-repair',
    date: '2026-11-25',
    timeSlot: 'বিকাল ৪:০০ - ৬:০০',
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    status: 'completed',
    assignedStaffId: 'staff-01',
    servicePrice: 700,
    areaCharge: 60,
    discount: 0,
    total: 760,
    createdAt: new Date().toISOString(),
  },
];

let serverCustomRequests = [
  {
    id: 'REQ-101',
    customerName: 'ড. জামান আহমেদ',
    customerPhone: '01711223344',
    address: 'বাড়ি #৫, রোড #২৭, ধানমন্ডি',
    area: 'ধানমন্ডি (Dhanmondi)',
    description: 'আমার ল্যাবরেটরির কিছু স্পেশাল টেস্ট কিট মহাখালী থেকে ধানমন্ডি নিয়ে আসতে হবে সাবধানে।',
    status: 'contacted',
    createdAt: '2026-11-25 15:30',
  },
];

// 1. Health & Server Status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'One Call Service Bangladesh Backend API',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    totalBookings: serverBookings.length,
    totalRequests: serverCustomRequests.length,
  });
});

// 2. Bookings CRUD
app.get('/api/bookings', (req, res) => {
  const { status, area } = req.query;
  let result = [...serverBookings];
  if (status) result = result.filter((b) => b.status === status);
  if (area) result = result.filter((b) => b.area === area);
  res.json({ success: true, count: result.length, data: result });
});

app.get('/api/bookings/:id', (req, res) => {
  const booking = serverBookings.find((b) => b.id.toLowerCase() === req.params.id.toLowerCase());
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  res.json({ success: true, data: booking });
});

app.post('/api/bookings', (req, res) => {
  const newBooking = {
    id: `OCS-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'pending',
    paymentStatus: req.body.paymentMethod === 'cod' ? 'unpaid' : 'paid',
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  serverBookings.unshift(newBooking);
  res.status(201).json({ success: true, message: 'Booking placed successfully', data: newBooking });
});

app.patch('/api/bookings/:id', (req, res) => {
  const index = serverBookings.findIndex((b) => b.id.toLowerCase() === req.params.id.toLowerCase());
  if (index === -1) return res.status(404).json({ success: false, message: 'Booking not found' });
  serverBookings[index] = { ...serverBookings[index], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ success: true, message: 'Booking updated', data: serverBookings[index] });
});

app.delete('/api/bookings/:id', (req, res) => {
  serverBookings = serverBookings.filter((b) => b.id.toLowerCase() !== req.params.id.toLowerCase());
  res.json({ success: true, message: 'Booking removed' });
});

// 3. Custom Requests API
app.get('/api/custom-requests', (req, res) => {
  res.json({ success: true, count: serverCustomRequests.length, data: serverCustomRequests });
});

app.post('/api/custom-requests', (req, res) => {
  const newRequest = {
    id: `REQ-${Math.floor(100 + Math.random() * 900)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  serverCustomRequests.unshift(newRequest);
  res.status(201).json({ success: true, message: 'Request submitted', data: newRequest });
});

app.patch('/api/custom-requests/:id', (req, res) => {
  const index = serverCustomRequests.findIndex((r) => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Request not found' });
  serverCustomRequests[index] = { ...serverCustomRequests[index], ...req.body };
  res.json({ success: true, data: serverCustomRequests[index] });
});

// 4. Analytics & Reports API
app.get('/api/reports/analytics', (req, res) => {
  const totalRevenue = serverBookings.reduce((sum, b) => sum + (b.total || 0), 0);
  const paidRevenue = serverBookings.filter((b) => b.paymentStatus === 'paid').reduce((sum, b) => sum + (b.total || 0), 0);
  const pendingOrders = serverBookings.filter((b) => b.status === 'pending').length;
  const inProgressOrders = serverBookings.filter((b) => b.status === 'assigned' || b.status === 'in_progress').length;
  const completedOrders = serverBookings.filter((b) => b.status === 'completed').length;

  res.json({
    success: true,
    data: {
      totalBookings: serverBookings.length,
      pendingOrders,
      inProgressOrders,
      completedOrders,
      totalRevenue,
      paidRevenue,
      unpaidRevenue: totalRevenue - paidRevenue,
      todayEstimatedRevenue: 28400,
    },
  });
});

// 5. CSV Export Endpoint
app.get('/api/export/bookings.csv', (req, res) => {
  const headers = 'ID,Customer,Phone,Area,Service,Total,Payment,Status,Date\n';
  const rows = serverBookings
    .map(
      (b) =>
        `"${b.id}","${b.customerName}","${b.customerPhone}","${b.area}","${b.serviceName}",${b.total},"${b.paymentStatus}","${b.status}","${b.date}"`
    )
    .join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="onecallservice-bookings.csv"');
  res.send(headers + rows);
});

// Start Server
app.listen(PORT, () => {
  console.log(`[OneCallService Server] Full-Stack Backend API running on port ${PORT}`);
});

export default app;
