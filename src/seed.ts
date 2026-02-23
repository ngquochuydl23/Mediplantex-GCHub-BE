import mongoose from 'mongoose';
import dotenv from 'dotenv';
import App from './models/App';
import Category from './models/Category';

dotenv.config();

// ── Menu Grid Apps (from menu-grid.tsx) ──
const menuAppsData = [
  {
    title: "App Registry",
    description: "Quản lý mục lục & URLs ứng dụng trung tâm cho toàn bộ tập đoàn.",
    url: "/gateway-control/registry",
    icon: "🔐",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
    status: "online",
    allowedRoles: ["SYSTEM-ADMIN", "MANAGER"],
    version: "v2.5.1",
    isInternal: true,
    versionHistory: [
      { version: "v2.5.1", date: "2024-05-20", author: "admin_root", changes: "Cập nhật logic phân phối URL theo vùng miền" },
      { version: "v2.4.9", date: "2024-05-15", author: "dev_team", changes: "Vá lỗi bảo mật CSRF trong console" },
    ],
  },
  {
    title: "Role & RBAC",
    description: "Định nghĩa vai trò, gán quyền và quản lý vòng đời người dùng.",
    url: "/gateway-control/rbac",
    icon: "👥",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    status: "online",
    allowedRoles: ["SYSTEM-ADMIN", "MANAGER"],
    version: "v1.2.0",
    isInternal: true,
    versionHistory: [
      { version: "v1.2.0", date: "2024-02-10", author: "security_lead", changes: "Tích hợp EntraID v2" },
    ],
  },
  {
    title: "System Health",
    description: "Theo dõi tình trạng máy chủ, logs lỗi và hiệu năng thời gian thực.",
    url: "/gateway-control",
    icon: "📊",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    status: "maintenance",
    allowedRoles: ["SYSTEM-ADMIN", "MANAGER"],
    version: "v4.0.0-rc1",
    isInternal: true,
  },
  {
    title: "POS Nhà thuốc",
    description: "Giao diện bán lẻ nhanh, tích hợp thanh toán QR và quản lý ca trực.",
    url: "https://pos.nhathuoc.vn",
    icon: "💊",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v5.8.0",
  },
  {
    title: "Quản lý chuỗi",
    description: "Điều phối tồn kho giữa các chi nhánh, báo cáo doanh thu tổng hợp.",
    url: "https://mgmt.nhathuoc.vn",
    icon: "🏪",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    status: "online",
    allowedRoles: ["MANAGER", "SYSTEM-ADMIN"],
    version: "v3.2.1",
  },
  {
    title: "Quản lý kho (WMS)",
    description: "Hệ thống quản lý nhập xuất, vị trí kho và tối ưu hóa lấy hàng.",
    url: "https://wms.nhathuoc.vn",
    icon: "🏭",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v2.10.4",
    versionHistory: [
      { version: "v2.10.4", date: "2024-05-18", author: "wms_prod", changes: "Tối ưu hóa thuật toán FIFO cho kho mát" },
    ],
  },
  {
    title: "Bệnh án điện tử",
    description: "Quản lý hồ sơ bệnh nhân, kết quả xét nghiệm và lịch sử khám bệnh.",
    url: "https://emr.phongkham.vn",
    icon: "🗂️",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v1.4.0",
  },
  {
    title: "Cổng nhân sự",
    description: "Xem bảng công, đăng ký nghỉ phép và cập nhật thông tin cá nhân.",
    url: "https://hrm.nhathuoc.vn",
    icon: "👤",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v4.2.0",
  },
  {
    title: "Hệ thống ERP",
    description: "Quản trị nguồn lực doanh nghiệp tích hợp kế toán và cung ứng.",
    url: "https://erp.nhathuoc.vn",
    icon: "🔗",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v2024.Q1",
  },
  {
    title: "Notification Hub",
    description: "Trung tâm quản lý thông báo, email và tin nhắn hệ thống tập trung.",
    url: "#",
    icon: "🔔",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-500",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v2.0.1",
    isInternal: true,
  },
];

// ── App Registry Apps (from app-registry.tsx) ──
const registryAppsData = [
  {
    title: "Medi-POS Retail",
    description: "Hệ thống bán lẻ POS dành cho chuỗi nhà thuốc Mediplantex.",
    url: "https://pos.mediplantex.vn",
    icon: "🏪",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v5.8.2",
    isInternal: true,
    type: "internal",
    visibility: "All Staff",
  },
  {
    title: "Inventory Management",
    description: "Quản lý tồn kho và theo dõi hàng hóa cho bộ phận kho vận.",
    url: "https://stock.mediplantex.vn",
    icon: "📦",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    status: "online",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v2.2.0",
    isInternal: true,
    type: "internal",
    visibility: "Warehouse",
  },
  {
    title: "Employee Self-Service",
    description: "Cổng tự phục vụ cho nhân viên - nghỉ phép, bảng lương, hồ sơ.",
    url: "https://ess.mediplantex.vn",
    icon: "👤",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    status: "maintenance",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v1.4.5",
    isInternal: true,
    type: "internal",
    visibility: "All Staff",
  },
  {
    title: "SAP Business One",
    description: "Hệ thống ERP SAP tích hợp quản lý tài chính và kế toán.",
    url: "https://sap.external.com",
    icon: "🔗",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    status: "online",
    allowedRoles: ["MANAGER", "SYSTEM-ADMIN"],
    version: "v2024.1",
    isInternal: false,
    type: "external",
    visibility: "Finance",
  },
  {
    title: "Customer Portal",
    description: "Cổng thông tin khách hàng - tra cứu đơn hàng và hỗ trợ.",
    url: "https://portal.mediplantex.vn",
    icon: "🌐",
    iconBg: "bg-cyan-100",
    iconColor: "text-cyan-600",
    status: "offline",
    allowedRoles: ["STAFF", "MANAGER", "SYSTEM-ADMIN"],
    version: "v0.9.8-beta",
    isInternal: true,
    type: "internal",
    visibility: "Public",
  },
  {
    title: "Regional Sales Hub",
    description: "Trung tâm điều phối bán hàng theo vùng miền.",
    url: "https://sales.mediplantex.vn",
    icon: "📈",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    status: "online",
    allowedRoles: ["MANAGER", "SYSTEM-ADMIN"],
    version: "v3.1.2",
    isInternal: true,
    type: "internal",
    visibility: "Sales Admin",
  },
];

const categoriesData = [
  {
    label: "Hệ thống quản trị (Admin Control)",
    labelBg: "bg-fuchsia-100",
    labelColor: "text-fuchsia-700",
    appTitles: ["App Registry", "Role & RBAC", "System Health"]
  },
  {
    label: "Nhà thuốc",
    labelBg: "bg-green-100",
    labelColor: "text-green-700",
    appTitles: ["POS Nhà thuốc", "Quản lý chuỗi"]
  },
  {
    label: "Kho vận",
    labelBg: "bg-amber-100",
    labelColor: "text-amber-700",
    appTitles: ["Quản lý kho (WMS)"]
  },
  {
    label: "Phòng khám",
    labelBg: "bg-blue-100",
    labelColor: "text-blue-700",
    appTitles: ["Bệnh án điện tử"]
  },
  {
    label: "Nhân sự",
    labelBg: "bg-purple-100",
    labelColor: "text-purple-700",
    appTitles: ["Cổng nhân sự"]
  },
  {
    label: "Hệ thống chung",
    labelBg: "bg-slate-100",
    labelColor: "text-slate-700",
    appTitles: ["Hệ thống ERP", "Notification Hub"]
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediplantex-gchub');
    console.log('Connected to MongoDB');

    // Clear existing data
    await App.deleteMany({});
    await Category.deleteMany({});
    console.log('Cleared existing data');

    // Insert menu apps
    const createdMenuApps = await App.insertMany(menuAppsData);
    console.log(`Inserted ${createdMenuApps.length} menu apps`);

    // Insert registry apps
    const createdRegistryApps = await App.insertMany(registryAppsData);
    console.log(`Inserted ${createdRegistryApps.length} registry apps`);

    const allApps = [...createdMenuApps, ...createdRegistryApps];

    // Insert categories with references to apps
    const categoriesToInsert = categoriesData.map(cat => {
      const appIds = allApps
        .filter(app => cat.appTitles.includes(app.title))
        .map(app => app._id);
      
      return {
        label: cat.label,
        labelBg: cat.labelBg,
        labelColor: cat.labelColor,
        items: appIds,
      };
    });

    const createdCategories = await Category.insertMany(categoriesToInsert);
    console.log(`Inserted ${createdCategories.length} categories`);

    console.log('\nSeeding completed successfully!');
    console.log(`Total apps: ${allApps.length}`);
    console.log(`Total categories: ${createdCategories.length}`);
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
