
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ShoppingBag, Settings, Trash2, Plus, Search, ChevronLeft, ChevronRight, 
  X, Package, CheckCircle, Phone, MapPin, Sparkles, ArrowRight, 
  ClipboardList, User, Clock, Filter, ArrowUpDown, RotateCcw, 
  Lock, Save, Globe, Printer, LogOut, LayoutDashboard, QrCode, Image as ImageIcon,
  FileDown, FileUp, Truck
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Product, Category, CartItem, Order, Language, SiteSettings } from './types';
import { generateProductDescription } from './services/geminiService';

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'أرز بسمتي درجة أولى', description: 'أرز بسمتي عالي الجودة، طويل الحبة ومثالي للكبسة.', price: 45, category: Category.FOOD, imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400', barcode: '6281234567890', stock: 50, createdAt: '2023-01-01T10:00:00Z' },
  { id: '2', name: 'علبة شوكولاتة فاخرة', description: 'مجموعة من الشوكولاتة البلجيكية المحشوة بالكراميل والمكسرات.', price: 85, category: Category.SWEETS, imageUrl: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&q=80&w=400', barcode: '6289876543210', stock: 20, createdAt: '2023-02-01T10:00:00Z' },
  { id: '3', name: 'زيت زيتون بكر ممتاز', description: 'عصرة أولى على البارد، طبيعي 100%.', price: 32, category: Category.FOOD, imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacabc88c5?auto=format&fit=crop&q=80&w=400', barcode: '6285544332211', stock: 35, createdAt: '2023-03-01T10:00:00Z' }
];

const TRANSLATIONS = {
  ar: {
    siteSloganLabel: 'شعار المتجر', searchPlaceholder: 'ابحث عن منتج بالاسم أو الباركود...', products: 'المنتجات', orders: 'الطلبات', 
    settings: 'الإعدادات', all: 'الكل', inStock: 'متوفر', outOfStock: 'نفد', addToCart: 'أضف للسلة', 
    cart: 'سلة المشتريات', total: 'الإجمالي', checkout: 'إتمام الطلب', deliveryDetails: 'بيانات التوصيل', 
    fullName: 'الاسم الكامل', phoneLabel: 'رقم الجوال', addressLabel: 'العنوان', confirmOrder: 'تأكيد الطلب', 
    adminLogin: 'دخول المسؤول', password: 'كلمة المرور', login: 'دخول', siteNameLabel: 'اسم المتجر', 
    currencyLabel: 'العملة', changePassword: 'تغيير كلمة المرور', save: 'حفظ', cancel: 'إلغاء', 
    addOrder: 'تم الطلب بنجاح! شكراً لثقتكم.', language: 'English', emptyCart: 'سلتك فارغة', subtotal: 'المجموع الفرعي',
    advancedOptions: 'خيارات متقدمة', sortBy: 'الترتيب حسب', newest: 'الأحدث', oldest: 'الأقدم', 
    priceHighLow: 'السعر: أعلى إلى أقل', priceLowHigh: 'السعر: أقل إلى أعلى', printInvoice: 'طباعة الفاتورة',
    orderStatus: 'حالة الطلب', pending: 'قيد الانتظار', completed: 'مكتمل', managerPanel: 'لوحة الإدارة',
    customerView: 'واجهة العملاء', logout: 'خروج', contactInfo: 'معلومات التواصل', barcodeLabel: 'الباركود',
    productImageLabel: 'صورة المنتج', productData: 'بيانات المنتج', deliveryFeeLabel: 'رسوم التوصيل',
    importExcel: 'استيراد من Excel', exportExcel: 'تصدير النموذج'
  },
  en: {
    siteSloganLabel: 'Site Slogan', searchPlaceholder: 'Search by name or barcode...', products: 'Products', orders: 'Orders', 
    settings: 'Settings', all: 'All', inStock: 'In Stock', outOfStock: 'Out of Stock', addToCart: 'Add to Cart', 
    cart: 'Shopping Cart', total: 'Total', checkout: 'Checkout', deliveryDetails: 'Delivery Details', 
    fullName: 'Full Name', phoneLabel: 'Phone Number', addressLabel: 'Address', confirmOrder: 'Confirm Order', 
    adminLogin: 'Admin Login', password: 'Password', login: 'Login', siteNameLabel: 'Store Name', 
    currencyLabel: 'Currency', changePassword: 'Change Password', save: 'Save', cancel: 'Cancel', 
    addOrder: 'Order placed successfully! Thank you.', language: 'العربية', emptyCart: 'Cart is empty', subtotal: 'Subtotal',
    advancedOptions: 'Advanced Options', sortBy: 'Sort By', newest: 'Newest', oldest: 'Oldest', 
    priceHighLow: 'Price: High to Low', priceLowHigh: 'Price: Low to High', printInvoice: 'Print Invoice',
    orderStatus: 'Order Status', pending: 'Pending', completed: 'Completed', managerPanel: 'Manager Panel',
    customerView: 'Customer View', logout: 'Logout', contactInfo: 'Contact Information', barcodeLabel: 'Barcode',
    productImageLabel: 'Product Image', productData: 'Product Data', deliveryFeeLabel: 'Delivery Fee',
    importExcel: 'Import from Excel', exportExcel: 'Export Template'
  }
};

const App: React.FC = () => {
  // --- States ---
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('lang') as Language) || 'ar');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    const saved = localStorage.getItem('siteSettings');
    return saved ? JSON.parse(saved) : { 
      siteName: 'متجر البركة', 
      siteSlogan: 'جودة تستحق الثقة',
      currency: 'ر.س', 
      phone: '+966 50 123 4567',
      address: 'المملكة العربية السعودية، الرياض',
      adminPassword: '102030',
      deliveryFee: 15
    };
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState<'products' | 'orders' | 'settings'>('orders');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  
  // UI State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'الكل'>('الكل');
  const [stockFilter, setStockFilter] = useState<'all' | 'inStock' | 'outOfStock'>('all');
  const [sortBy, setSortBy] = useState<string>('date-newest');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '', address: '' });
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Effects ---
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
  }, [lang]);

  useEffect(() => localStorage.setItem('siteSettings', JSON.stringify(siteSettings)), [siteSettings]);
  useEffect(() => localStorage.setItem('products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('orders', JSON.stringify(orders)), [orders]);

  // --- Helpers ---
  const t = (key: keyof typeof TRANSLATIONS['ar']) => TRANSLATIONS[lang][key] || key;

  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter(p => {
      const lowerSearch = searchTerm.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(lowerSearch) || 
                          (p.barcode && p.barcode.toLowerCase().includes(lowerSearch));
      const matchesCategory = selectedCategory === 'الكل' || p.category === selectedCategory;
      const matchesStock = stockFilter === 'all' || (stockFilter === 'inStock' && p.stock > 0) || (stockFilter === 'outOfStock' && p.stock === 0);
      return matchesSearch && matchesCategory && matchesStock;
    });

    result.sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'date-oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [products, searchTerm, selectedCategory, stockFilter, sortBy]);

  const cartSubtotal = useMemo(() => cart.reduce((sum, i) => sum + (i.price * i.quantity), 0), [cart]);
  const cartTotal = cartSubtotal + siteSettings.deliveryFee;

  // --- Actions ---
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPassword === siteSettings.adminPassword) {
      setIsAdmin(true);
      setShowLoginModal(false);
      setLoginPassword('');
    } else {
      alert(lang === 'ar' ? 'كلمة المرور خاطئة' : 'Incorrect password');
    }
  };

  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const bstr = event.target?.result;
      const workbook = XLSX.read(bstr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet) as any[];

      const importedProducts: Product[] = data.map((item, index) => ({
        id: `IMP-${Date.now()}-${index}`,
        name: item['اسم المنتج'] || item['Name'] || 'منتج جديد',
        description: item['الوصف'] || item['Description'] || '',
        price: Number(item['السعر'] || item['Price']) || 0,
        category: (item['التصنيف'] || item['Category']) as Category || Category.FOOD,
        imageUrl: item['رابط الصورة'] || item['Image URL'] || '',
        barcode: String(item['الباركود'] || item['Barcode'] || ''),
        stock: Number(item['المخزون'] || item['Stock']) || 0,
        createdAt: new Date().toISOString()
      }));

      if (importedProducts.length > 0) {
        if (confirm(`تم العثور على ${importedProducts.length} منتج. هل تريد استيرادها؟`)) {
          setProducts(prev => [...importedProducts, ...prev]);
        }
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadExcelTemplate = () => {
    const template = [
      { 'اسم المنتج': 'مثال منتج', 'الوصف': 'وصف المنتج هنا', 'السعر': 50, 'التصنيف': 'مواد غذائية', 'رابط الصورة': '', 'الباركود': '123456', 'المخزون': 100 }
    ];
    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
    XLSX.writeFile(workbook, "store_products_template.xlsx");
  };

  const addToCart = (product: Product) => {
    if (product.stock === 0) return;
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      items: [...cart],
      total: cartTotal,
      deliveryFee: siteSettings.deliveryFee,
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      customerAddress: customerInfo.address,
      date: new Date().toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US'),
      status: 'pending'
    };
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setShowCheckout(false);
    setIsCartOpen(false);
    setShowOrderSuccess(true);
    setTimeout(() => setShowOrderSuccess(false), 4000);
  };

  const handlePrint = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const invoiceHTML = `
      <html dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
        <head>
          <title>Invoice ${order.id}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
            body { font-family: 'Tajawal', sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 3px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
            .info { display: flex; justify-content: space-between; margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { background: #f9fafb; border-bottom: 2px solid #eee; padding: 12px; text-align: right; font-weight: bold; }
            td { border-bottom: 1px solid #eee; padding: 12px; text-align: right; }
            .totals { margin-right: auto; width: 250px; }
            .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
            .grand-total { border-top: 2px solid #10b981; margin-top: 10px; padding-top: 10px; font-size: 20px; font-weight: bold; color: #10b981; }
            .footer { text-align: center; font-size: 12px; color: #888; margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0;">${siteSettings.siteName}</h1>
            <p style="margin: 5px 0;">${siteSettings.siteSlogan}</p>
          </div>
          <div class="info">
            <div>
              <h3 style="color: #10b981;">بيانات العميل</h3>
              <p><b>الاسم:</b> ${order.customerName}</p>
              <p><b>الجوال:</b> ${order.customerPhone}</p>
              <p><b>العنوان:</b> ${order.customerAddress}</p>
            </div>
            <div>
              <h3 style="color: #10b981;">بيانات الفاتورة</h3>
              <p><b>رقم الطلب:</b> ${order.id}</p>
              <p><b>التاريخ:</b> ${order.date}</p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>المنتج</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity}</td>
                  <td>${item.price} ${siteSettings.currency}</td>
                  <td>${item.price * item.quantity} ${siteSettings.currency}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="totals">
            <div class="total-row">
              <span>المجموع الفرعي:</span>
              <span>${order.total - order.deliveryFee} ${siteSettings.currency}</span>
            </div>
            <div class="total-row">
              <span>رسوم التوصيل:</span>
              <span>${order.deliveryFee} ${siteSettings.currency}</span>
            </div>
            <div class="total-row grand-total">
              <span>الإجمالي النهائي:</span>
              <span>${order.total} ${siteSettings.currency}</span>
            </div>
          </div>
          <div class="footer">
            <p>شكراً لتعاملكم معنا - ننتظر زيارتكم القادمة</p>
            <p>${siteSettings.phone} | ${siteSettings.address}</p>
          </div>
          <script>window.print(); setTimeout(() => window.close(), 500);</script>
        </body>
      </html>
    `;
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  return (
    <div className={`min-h-screen flex flex-col bg-gray-50/50 ${lang === 'en' ? 'font-sans' : ''}`}>
      {/* Top Banner (Admin Mode Indicator) */}
      {isAdmin && (
        <div className="no-print bg-orange-600 text-white text-center py-1 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2">
          <LayoutDashboard size={12} /> {t('managerPanel')}
        </div>
      )}

      {/* Success Notification */}
      {showOrderSuccess && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-emerald-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle size={24} />
          <span className="font-bold">{t('addOrder')}</span>
        </div>
      )}

      {/* Header */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => {setIsAdmin(false); setAdminTab('orders');}}>
            <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-lg shadow-emerald-200">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 leading-tight">{siteSettings.siteName}</h1>
              <p className="text-[10px] text-emerald-600 font-black uppercase tracking-wider">{siteSettings.siteSlogan}</p>
            </div>
          </div>

          {!isAdmin && (
            <div className="hidden md:flex flex-1 max-w-md relative">
              <Search className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
              <input 
                type="text" 
                placeholder={t('searchPlaceholder')} 
                className={`w-full bg-gray-100 border-none rounded-full py-2 ${lang === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'} focus:ring-2 focus:ring-emerald-500 text-sm`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="p-2 bg-gray-100 text-gray-600 rounded-full hover:bg-emerald-50 hover:text-emerald-600 transition-all flex items-center gap-1 px-3"
            >
              <Globe size={18} />
              <span className="text-xs font-bold">{t('language')}</span>
            </button>

            <button 
              onClick={() => isAdmin ? setIsAdmin(false) : setShowLoginModal(true)}
              className={`p-2 rounded-full transition-all ${isAdmin ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title={isAdmin ? t('customerView') : t('adminLogin')}
            >
              {isAdmin ? <LogOut size={20} /> : <Lock size={20} />}
            </button>
            
            {!isAdmin && (
              <button onClick={() => setIsCartOpen(true)} className="relative p-2 bg-emerald-50 text-emerald-700 rounded-full hover:bg-emerald-100">
                <ShoppingBag size={20} />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white font-bold">
                    {cart.reduce((a, b) => a + b.quantity, 0)}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Admin Tabs */}
      {isAdmin && (
        <nav className="no-print bg-white border-b border-gray-100">
          <div className="container mx-auto px-4 flex overflow-x-auto no-scrollbar">
            {[
              { id: 'orders', label: t('orders'), icon: ClipboardList, badge: orders.filter(o => o.status === 'pending').length },
              { id: 'products', label: t('products'), icon: Package },
              { id: 'settings', label: t('settings'), icon: Settings }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setAdminTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${adminTab === tab.id ? 'border-orange-600 text-orange-600 bg-orange-50/30' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
              >
                <tab.icon size={18} /> {tab.label}
                {tab.badge > 0 && <span className="bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{tab.badge}</span>}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        
        {/* CUSTOMER VIEW */}
        {!isAdmin && (
          <>
            {/* Promo Banner */}
            <div className="relative rounded-[2.5rem] overflow-hidden bg-emerald-900 text-white mb-10 shadow-2xl shadow-emerald-100/50 flex items-center min-h-[220px]">
              <div className="absolute inset-0 bg-gradient-to-l from-emerald-900 via-transparent to-transparent z-10 opacity-70"></div>
              <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200" className="absolute inset-0 w-full h-full object-cover opacity-40" />
              <div className="relative z-20 p-8 md:p-12 max-w-xl">
                <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-wider mb-4">متوفر الآن</span>
                <h2 className="text-3xl md:text-5xl font-black mb-4 leading-tight">تسوق أفضل المنتجات الغذائية والحلويات</h2>
                <p className="text-emerald-100/80 text-sm mb-6 leading-relaxed">اطلب الآن واستمتع بجودة استثنائية وتوصيل سريع لباب منزلك.</p>
                <button onClick={() => setSelectedCategory('الكل')} className="bg-white text-emerald-900 px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-emerald-50 transition-all shadow-xl active:scale-95">
                  ابدأ التسوق <ArrowRight size={20} />
                </button>
              </div>
            </div>

            {/* Product List */}
            <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-gray-100 mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0">
                {['الكل', ...Object.values(Category)].map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setSelectedCategory(cat as any)}
                    className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {cat === 'الكل' ? t('all') : cat}
                  </button>
                ))}
              </div>
              <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="p-3 bg-gray-50 rounded-2xl flex items-center gap-2 text-sm font-bold text-gray-600 hover:bg-gray-100">
                <Filter size={18} /> {t('advancedOptions')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredAndSortedProducts.map(p => (
                <div key={p.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group flex flex-col h-full">
                  <div className="relative h-60 overflow-hidden">
                    <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-emerald-600 shadow-sm">{p.category}</div>
                    {p.stock === 0 && <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center"><span className="bg-red-500 text-white px-5 py-2 rounded-full font-black text-xs shadow-lg uppercase tracking-wider">{t('outOfStock')}</span></div>}
                    {p.barcode && (
                      <div className="absolute bottom-4 right-4 bg-white/60 backdrop-blur p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        <QrCode size={12} className="text-gray-500" />
                        <span className="text-[9px] font-mono font-bold text-gray-600">{p.barcode}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-bold text-lg mb-1 text-gray-800">{p.name}</h3>
                    <p className="text-[10px] text-gray-400 line-clamp-2 mb-6 leading-relaxed">{p.description}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-2xl font-black text-emerald-600 leading-none">{p.price}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{siteSettings.currency}</span>
                      </div>
                      <button 
                        onClick={() => addToCart(p)}
                        disabled={p.stock === 0}
                        className={`p-3.5 rounded-2xl transition-all active:scale-90 ${p.stock === 0 ? 'bg-gray-100 text-gray-300' : 'bg-gray-900 text-white hover:bg-emerald-600 shadow-xl shadow-emerald-100'}`}
                      >
                        <Plus size={24} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* MANAGER VIEW */}
        {isAdmin && (
          <div className="animate-in fade-in duration-500">
            {adminTab === 'settings' ? (
              <div className="max-w-3xl mx-auto bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-black mb-10 flex items-center gap-3">
                  <Settings className="text-orange-600" /> {t('settings')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('siteNameLabel')}</label>
                    <input 
                      type="text" 
                      value={siteSettings.siteName}
                      onChange={(e) => setSiteSettings({...siteSettings, siteName: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-bold"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('siteSloganLabel')}</label>
                    <input 
                      type="text" 
                      value={siteSettings.siteSlogan}
                      onChange={(e) => setSiteSettings({...siteSettings, siteSlogan: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('phoneLabel')}</label>
                    <input 
                      type="text" 
                      value={siteSettings.phone}
                      onChange={(e) => setSiteSettings({...siteSettings, phone: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('currencyLabel')}</label>
                    <input 
                      type="text" 
                      value={siteSettings.currency}
                      onChange={(e) => setSiteSettings({...siteSettings, currency: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest flex items-center gap-1">
                      <Truck size={12}/> {t('deliveryFeeLabel')}
                    </label>
                    <input 
                      type="number" 
                      value={siteSettings.deliveryFee}
                      onChange={(e) => setSiteSettings({...siteSettings, deliveryFee: Number(e.target.value)})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-bold"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('addressLabel')}</label>
                    <textarea 
                      rows={2}
                      value={siteSettings.address}
                      onChange={(e) => setSiteSettings({...siteSettings, address: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-bold resize-none"
                    />
                  </div>
                  <div className="md:col-span-2 pt-8 border-t border-gray-100">
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('changePassword')}</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500"
                      onBlur={(e) => e.target.value && setSiteSettings({...siteSettings, adminPassword: e.target.value})}
                    />
                    <p className="text-[10px] text-gray-400 mt-2">سيتم حفظ كلمة المرور الجديدة تلقائياً عند الخروج من الحقل.</p>
                  </div>
                </div>
                <button className="w-full bg-orange-600 text-white py-5 rounded-[2rem] font-black mt-10 shadow-2xl hover:bg-orange-700 transition-all flex items-center justify-center gap-3">
                  <Save size={24} /> {t('save')}
                </button>
              </div>
            ) : adminTab === 'orders' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-2xl font-black flex items-center gap-3">
                    <ClipboardList className="text-orange-600" /> {t('orders')}
                  </h2>
                  <div className="text-[10px] bg-white px-4 py-2 rounded-full border border-gray-100 text-gray-500 font-bold">
                    إجمالي الطلبات: {orders.length}
                  </div>
                </div>
                
                {orders.length === 0 ? (
                  <div className="py-32 flex flex-col items-center justify-center text-gray-300">
                    <ClipboardList size={80} className="opacity-10 mb-4" />
                    <p className="font-bold">لا يوجد طلبات واردة حالياً</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {orders.map(order => (
                      <div key={order.id} className={`bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md ${order.status === 'completed' ? 'opacity-60 grayscale-[0.5]' : 'border-emerald-100'}`}>
                        <div className="flex flex-col md:flex-row justify-between gap-8">
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center flex-wrap gap-4">
                              <span className="font-black text-2xl text-gray-800">{order.id}</span>
                              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === 'completed' ? 'bg-gray-100 text-gray-400' : 'bg-emerald-100 text-emerald-600 animate-pulse'}`}>
                                {order.status === 'pending' ? t('pending') : t('completed')}
                              </span>
                              <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold">
                                <Clock size={12} /> {order.date}
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-gray-50/50 p-6 rounded-3xl">
                              <div className="space-y-1">
                                <div className="text-[10px] text-gray-400 font-black uppercase tracking-wider mb-2 flex items-center gap-1"><User size={12}/> {t('deliveryDetails')}</div>
                                <p className="font-black text-gray-800">{order.customerName}</p>
                                <p className="text-sm font-bold text-emerald-600" dir="ltr">{order.customerPhone}</p>
                                <p className="text-xs text-gray-500 leading-relaxed mt-1">{order.customerAddress}</p>
                              </div>
                              <div className="space-y-2">
                                <div className="text-[10px] text-gray-400 font-black uppercase tracking-wider mb-2 flex items-center gap-1"><Package size={12}/> {t('products')}</div>
                                {order.items.map(i => (
                                  <div key={i.id} className="flex justify-between text-xs">
                                    <span className="text-gray-600 font-bold">{i.name} <span className="text-gray-300">x{i.quantity}</span></span>
                                    <span className="font-black">{i.price * i.quantity} {siteSettings.currency}</span>
                                  </div>
                                ))}
                                <div className="pt-2 border-t border-gray-100 mt-2 flex justify-between items-center">
                                  <span className="text-xs font-bold text-gray-400">رسوم التوصيل:</span>
                                  <span className="text-xs font-bold">{order.deliveryFee} {siteSettings.currency}</span>
                                </div>
                                <div className="pt-2 border-t border-gray-100 mt-2 flex justify-between">
                                  <span className="text-xs font-black">{t('total')}</span>
                                  <span className="text-lg font-black text-emerald-600">{order.total} {siteSettings.currency}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex md:flex-col gap-2 justify-center">
                            <button 
                              onClick={() => handlePrint(order)} 
                              className="p-4 bg-gray-100 text-gray-600 rounded-2xl hover:bg-gray-200 transition-all shadow-sm flex flex-col items-center gap-2 min-w-[100px]"
                            >
                              <Printer size={20} />
                              <span className="text-[10px] font-black">{t('printInvoice')}</span>
                            </button>
                            
                            {order.status !== 'completed' && (
                              <button 
                                onClick={() => markOrderCompleted(order.id)} 
                                className="p-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex flex-col items-center gap-2 min-w-[100px]"
                              >
                                <CheckCircle size={20} />
                                <span className="text-[10px] font-black">{t('completed')}</span>
                              </button>
                            )}

                            <button 
                              onClick={() => deleteOrder(order.id)} 
                              className="p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all flex flex-col items-center gap-2 min-w-[100px]"
                            >
                              <Trash2 size={20} />
                              <span className="text-[10px] font-black">{t('cancel')}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* PRODUCTS MANAGEMENT TAB */
              <div className="space-y-8">
                <div className="flex flex-col lg:flex-row items-center justify-between mb-8 gap-4">
                  <h2 className="text-2xl font-black flex items-center gap-3">
                    <Package className="text-orange-600" /> {t('products')}
                  </h2>
                  <div className="flex flex-wrap gap-2 items-center justify-center lg:justify-end">
                    <div className="relative">
                      <Search className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400`} size={16} />
                      <input 
                        type="text" 
                        placeholder={t('searchPlaceholder')} 
                        className={`bg-white border border-gray-100 rounded-full py-2.5 text-sm ${lang === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'} focus:ring-2 focus:ring-orange-500 w-64 shadow-sm`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept=".xlsx, .xls" 
                      onChange={handleExcelImport}
                    />
                    
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-100 transition-all shadow-sm"
                      title={t('importExcel')}
                    >
                      <FileUp size={20} />
                      <span className="hidden sm:inline">{t('importExcel')}</span>
                    </button>

                    <button 
                      onClick={downloadExcelTemplate}
                      className="p-3 bg-blue-50 text-blue-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-100 transition-all shadow-sm"
                      title={t('exportExcel')}
                    >
                      <FileDown size={20} />
                      <span className="hidden sm:inline">{t('exportExcel')}</span>
                    </button>

                    <button 
                      onClick={() => setEditingProduct({ category: Category.FOOD, stock: 10, imageUrl: '' })}
                      className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-xl hover:bg-black transition-all"
                    >
                      <Plus size={20} /> 
                      <span className="hidden sm:inline">إضافة منتج</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredAndSortedProducts.map(p => (
                    <div key={p.id} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 p-2 shadow-sm flex flex-col group transition-all hover:shadow-lg">
                      <div className="relative h-48 rounded-[1.5rem] overflow-hidden">
                        <img src={p.imageUrl || 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=400'} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute top-2 right-2 flex gap-1">
                          <button onClick={() => setEditingProduct(p)} className="p-2 bg-white/90 backdrop-blur rounded-full text-blue-600 shadow-sm hover:bg-blue-50 transition-colors"><Settings size={14}/></button>
                          <button onClick={() => handleDeleteProduct(p.id)} className="p-2 bg-white/90 backdrop-blur rounded-full text-red-600 shadow-sm hover:bg-red-50 transition-colors"><Trash2 size={14}/></button>
                        </div>
                        {p.barcode && (
                          <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[8px] font-mono text-white flex items-center gap-1">
                            <QrCode size={10} /> {p.barcode}
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-gray-800 line-clamp-1">{p.name}</h4>
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-50">
                          <span className="font-black text-emerald-600">{p.price} {siteSettings.currency}</span>
                          <span className={`text-[10px] font-bold ${p.stock > 5 ? 'text-gray-400' : 'text-red-500'}`}>المخزون: {p.stock}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Admin Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setShowLoginModal(false)}></div>
          <form onSubmit={handleAdminLogin} className="relative bg-white rounded-[3rem] w-full max-w-sm p-10 shadow-2xl animate-in zoom-in duration-300">
            <div className="bg-orange-100 text-orange-600 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Lock size={32} />
            </div>
            <h2 className="text-2xl font-black mb-2 text-center text-gray-800">{t('adminLogin')}</h2>
            <p className="text-center text-gray-400 text-xs mb-8">يرجى إدخال كلمة المرور للوصول إلى لوحة الإدارة</p>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('password')}</label>
                <input 
                  autoFocus
                  required 
                  type="password" 
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 font-mono text-center text-xl tracking-widest"
                  placeholder="••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="w-full bg-orange-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-orange-100 hover:bg-orange-700 transition-all active:scale-95">
                {t('login')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cart Drawer */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isCartOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
        <div className={`absolute left-0 top-0 h-full w-full max-w-md bg-white shadow-2xl transition-transform duration-500 flex flex-col ${isCartOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-8 bg-emerald-600 text-white flex items-center justify-between">
            <h2 className="text-2xl font-black flex items-center gap-3">{t('cart')} <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">{cart.length}</span></h2>
            <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><X /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-300">
                <div className="bg-gray-50 p-10 rounded-[3rem] mb-6">
                  <ShoppingBag size={64} className="opacity-20" />
                </div>
                <p className="font-black text-gray-400">{t('emptyCart')}</p>
                <button onClick={() => setIsCartOpen(false)} className="mt-4 text-emerald-600 font-bold hover:underline">ابدأ التسوق الآن</button>
              </div>
            ) : (
              cart.map(i => (
                <div key={i.id} className="flex gap-4 items-center bg-gray-50/80 p-5 rounded-[2rem] border border-transparent hover:border-emerald-100 hover:bg-white transition-all group">
                  <img src={i.imageUrl} className="w-20 h-20 rounded-2xl object-cover shadow-sm" />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800">{i.name}</h4>
                    <div className="flex items-center gap-4 mt-2">
                       <span className="text-sm font-black text-emerald-600">{i.price * i.quantity} {siteSettings.currency}</span>
                       <div className="flex items-center bg-gray-200 rounded-xl">
                          <button onClick={() => updateQuantity(i.id, -1)} className="p-1 px-3 hover:bg-gray-300 transition-colors"><ChevronRight size={14} /></button>
                          <span className="px-1 text-xs font-black min-w-[20px] text-center">{i.quantity}</span>
                          <button onClick={() => updateQuantity(i.id, 1)} className="p-1 px-3 hover:bg-gray-300 transition-colors"><ChevronLeft size={14} /></button>
                       </div>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(i.id)} className="text-gray-300 hover:text-red-500 transition-colors p-2"><Trash2 size={18} /></button>
                </div>
              ))
            )}
          </div>
          {cart.length > 0 && (
            <div className="p-8 border-t border-gray-100 bg-gray-50/50 space-y-4">
               <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-bold text-xs uppercase tracking-widest">{t('subtotal')}</span>
                    <span className="font-bold text-gray-600">{cartSubtotal} {siteSettings.currency}</span>
                  </div>
                  <div className="flex justify-between items-center text-emerald-600">
                    <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-1"><Truck size={14}/> {t('deliveryFeeLabel')}</span>
                    <span className="font-bold">{siteSettings.deliveryFee} {siteSettings.currency}</span>
                  </div>
                  <div className="flex justify-between pt-4 border-t border-gray-200">
                    <span className="text-gray-900 font-black uppercase tracking-widest">{t('total')}</span>
                    <div className="text-right">
                      <span className="text-3xl font-black text-emerald-600">{cartTotal}</span>
                      <span className="text-xs font-bold text-gray-400 mr-1 uppercase">{siteSettings.currency}</span>
                    </div>
                  </div>
               </div>
               <button onClick={() => setShowCheckout(true)} className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-emerald-200 flex items-center justify-center gap-3 transform active:scale-95 transition-all">
                 {t('checkout')} <ArrowRight size={24} />
               </button>
            </div>
          )}
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowCheckout(false)}></div>
          <form onSubmit={handleCheckout} className="relative bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh] no-scrollbar">
             <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black text-gray-800">{t('deliveryDetails')}</h2>
                <button type="button" onClick={() => setShowCheckout(false)} className="p-2 hover:bg-gray-100 rounded-full transition-all"><X /></button>
             </div>
             <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('fullName')}</label>
                  <input required placeholder="محمد أحمد..." className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 font-bold" value={customerInfo.name} onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('phoneLabel')}</label>
                  <input required type="tel" dir="ltr" placeholder="+966 5x xxx xxxx" className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 font-mono text-lg" value={customerInfo.phone} onChange={e => setCustomerInfo({...customerInfo, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{t('addressLabel')}</label>
                  <textarea required placeholder="الرياض، حي الملقا، شارع..." rows={3} className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 font-bold resize-none" value={customerInfo.address} onChange={e => setCustomerInfo({...customerInfo, address: e.target.value})} />
                </div>
                
                <div className="bg-emerald-50 p-6 rounded-[2rem] space-y-2">
                   <div className="flex justify-between text-xs font-bold text-emerald-800">
                     <span>المجموع:</span>
                     <span>{cartSubtotal} {siteSettings.currency}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold text-emerald-800">
                     <span>رسوم التوصيل:</span>
                     <span>{siteSettings.deliveryFee} {siteSettings.currency}</span>
                   </div>
                   <div className="flex justify-between pt-2 border-t border-emerald-100 text-lg font-black text-emerald-900">
                     <span>الإجمالي:</span>
                     <span>{cartTotal} {siteSettings.currency}</span>
                   </div>
                </div>

                <div className="pt-4">
                  <button type="submit" className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black text-xl shadow-2xl shadow-emerald-200 transform active:scale-95 transition-all">
                    {t('confirmOrder')}
                  </button>
                </div>
             </div>
          </form>
        </div>
      )}

      {/* Admin Product Form (Add/Edit) */}
      {editingProduct && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setEditingProduct(null)}></div>
           <form onSubmit={handleSaveProduct} className="relative bg-white rounded-[3rem] w-full max-w-2xl p-10 shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300 no-scrollbar">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                  <Package className="text-orange-600" />
                  {editingProduct.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
                </h2>
                <button type="button" onClick={() => setEditingProduct(null)} className="p-2 hover:bg-gray-100 rounded-full transition-all"><X /></button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Side: Image Preview & Barcode */}
                <div className="space-y-6">
                  <div className="relative aspect-square rounded-[2rem] overflow-hidden bg-gray-100 border-2 border-dashed border-gray-200 flex items-center justify-center group">
                    {editingProduct.imageUrl ? (
                      <img src={editingProduct.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <div className="flex flex-col items-center text-gray-400">
                        <ImageIcon size={48} />
                        <span className="text-[10px] font-bold mt-2 uppercase">معاينة الصورة</span>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest flex items-center gap-1">
                      <QrCode size={12}/> {t('barcodeLabel')}
                    </label>
                    <input 
                      placeholder="أدخل رقم الباركود..."
                      value={editingProduct.barcode || ''} 
                      onChange={e => setEditingProduct({...editingProduct, barcode: e.target.value})} 
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 font-mono font-bold focus:ring-2 focus:ring-orange-500" 
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest flex items-center gap-1">
                      <ImageIcon size={12}/> رابط الصورة
                    </label>
                    <input 
                      placeholder="https://..."
                      value={editingProduct.imageUrl || ''} 
                      onChange={e => setEditingProduct({...editingProduct, imageUrl: e.target.value})} 
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 font-mono text-xs focus:ring-2 focus:ring-orange-500" 
                    />
                  </div>
                </div>

                {/* Right Side: Product Details */}
                <div className="space-y-6">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">اسم المنتج</label>
                    <input required value={editingProduct.name || ''} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-orange-500" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">السعر</label>
                      <div className="relative">
                        <input required type="number" value={editingProduct.price || ''} onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-black focus:ring-2 focus:ring-orange-500" />
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300">{siteSettings.currency}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">المخزون</label>
                      <input required type="number" value={editingProduct.stock || ''} onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-black focus:ring-2 focus:ring-orange-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">التصنيف</label>
                    <select value={editingProduct.category} onChange={e => setEditingProduct({...editingProduct, category: e.target.value as Category})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold appearance-none cursor-pointer focus:ring-2 focus:ring-orange-500">
                      {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div className="relative">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">الوصف الذكي</label>
                      <button type="button" onClick={handleGenerateDescription} className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1 hover:bg-emerald-100 transition-all shadow-sm">
                        <Sparkles size={12} /> توليد بالذكاء الاصطناعي
                      </button>
                    </div>
                    <textarea rows={4} value={editingProduct.description || ''} onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold resize-none focus:ring-2 focus:ring-orange-500" />
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full bg-gray-900 text-white py-5 rounded-[2.5rem] font-black mt-10 shadow-2xl hover:bg-black transition-all transform active:scale-95 flex items-center justify-center gap-2">
                 <Save size={24} /> {t('save')}
              </button>
           </form>
        </div>
      )}

      {/* Footer */}
      <footer className="no-print bg-white border-t border-gray-100 py-16 mt-20">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-right">
          <div className="md:col-span-2">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-6">
              <div className="bg-emerald-600 p-2 rounded-xl text-white">
                <ShoppingBag size={20} />
              </div>
              <span className="text-2xl font-black text-gray-800 tracking-tight">{siteSettings.siteName}</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm ml-auto md:ml-0">{siteSettings.siteSlogan} - وجهتكم المفضلة للتسوق المنزلي الذكي والسريع.</p>
          </div>
          <div>
            <h4 className="font-black mb-6 text-gray-800 uppercase tracking-widest">{t('contactInfo')}</h4>
            <div className="space-y-4 text-sm text-gray-500 font-bold">
               <div className="flex items-center gap-3 justify-center md:justify-start"><div className="bg-gray-100 p-2 rounded-full"><Phone size={14} className="text-emerald-600"/></div> {siteSettings.phone}</div>
               <div className="flex items-center gap-3 justify-center md:justify-start"><div className="bg-gray-100 p-2 rounded-full"><MapPin size={14} className="text-emerald-600"/></div> {siteSettings.address}</div>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end justify-end gap-2">
            <div className="text-[10px] text-gray-300 font-black uppercase tracking-[0.2em]">
              &copy; {new Date().getFullYear()} {siteSettings.siteName}
            </div>
            <div className="flex gap-4">
               <div className="w-8 h-8 bg-gray-50 rounded-lg"></div>
               <div className="w-8 h-8 bg-gray-50 rounded-lg"></div>
               <div className="w-8 h-8 bg-gray-50 rounded-lg"></div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );

  // --- Handlers ---
  function markOrderCompleted(id: string) {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'completed' } : o));
  }
  function deleteOrder(id: string) {
    if(confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا الطلب نهائياً؟' : 'Delete order permanently?')) {
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  }
  function updateQuantity(id: string, delta: number) {
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  }
  function removeFromCart(id: string) {
    setCart(prev => prev.filter(i => i.id !== id));
  }
  function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if(editingProduct?.id) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? (editingProduct as Product) : p));
    } else {
      const newP = { ...editingProduct, id: `PRD-${Date.now()}`, createdAt: new Date().toISOString() } as Product;
      setProducts(prev => [newP, ...prev]);
    }
    setEditingProduct(null);
  }
  function handleDeleteProduct(id: string) {
    if(confirm('هل تريد حذف هذا المنتج من المتجر؟')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  }
  async function handleGenerateDescription() {
    if(!editingProduct?.name) return alert('يرجى إدخال اسم المنتج أولاً');
    const desc = await generateProductDescription(editingProduct.name, editingProduct.category || Category.FOOD);
    setEditingProduct(prev => ({ ...prev, description: desc }));
  }
};

export default App;
