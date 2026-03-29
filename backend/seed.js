const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');
const Warehouse = require('./models/Warehouse');

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Category.deleteMany({});
  await Product.deleteMany({});
  await Coupon.deleteMany({});
  await Warehouse.deleteMany({});
  console.log('Cleared existing data');

  // Create admin user
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@freshcart.com',
    phone: '9999999999',
    password: 'admin123',
    role: 'admin',
    isVerified: true,
  });

  // Create test user
  const user = await User.create({
    name: 'Harshil',
    email: 'harshil@test.com',
    phone: '9876543210',
    password: 'test123',
    role: 'user',
    isVerified: true,
    addresses: [
      {
        label: 'Home',
        fullName: 'Harshil',
        phone: '9876543210',
        addressLine1: '123, Green Avenue',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        isDefault: true,
      },
    ],
  });

  console.log('Created users');

  // Create categories
  const categories = await Category.insertMany([
    { name: 'Fruits & Vegetables', slug: 'fruits-vegetables', description: 'Fresh fruits and vegetables', image: { url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400' }, order: 1 },
    { name: 'Dairy & Bakery', slug: 'dairy-bakery', description: 'Milk, cheese, bread and more', image: { url: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400' }, order: 2 },
    { name: 'Beverages', slug: 'beverages', description: 'Juices, tea, coffee and soft drinks', image: { url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400' }, order: 3 },
    { name: 'Snacks', slug: 'snacks', description: 'Chips, biscuits and namkeen', image: { url: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400' }, order: 4 },
    { name: 'Staples', slug: 'staples', description: 'Rice, dal, flour and oils', image: { url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400' }, order: 5 },
    { name: 'Personal Care', slug: 'personal-care', description: 'Soaps, shampoos and skincare', image: { url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400' }, order: 6 },
    { name: 'Cleaning & Household', slug: 'cleaning-household', description: 'Detergents, cleaners and utilities', image: { url: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400' }, order: 7 },
    { name: 'Meat & Seafood', slug: 'meat-seafood', description: 'Fresh chicken, mutton and fish', image: { url: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=400' }, order: 8 },
  ]);

  console.log(`Created ${categories.length} categories`);

  const [fruits, dairy, beverages, snacks, staples, personalCare, cleaning, meat] = categories;

  // Create products
  const products = await Product.insertMany([
    // Fruits & Vegetables
    { name: 'Fresh Bananas', slug: 'fresh-bananas-1', description: 'A bunch of ripe, sweet bananas perfect for snacking or smoothies. Rich in potassium and natural energy.', brand: 'FreshCart Farms', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600' }], price: 40, mrp: 50, discount: 20, unit: '1 dozen', weight: 1000, stock: 150, isFeatured: true, tags: ['fruits', 'organic', 'fresh'], nutritionInfo: { calories: '89 kcal', protein: '1.1g', carbs: '23g', fat: '0.3g' } },
    { name: 'Red Apples (Shimla)', slug: 'red-apples-shimla-1', description: 'Premium quality Shimla apples. Crisp, juicy and sweet. Great source of dietary fiber.', brand: 'Mountain Fresh', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600' }], price: 160, mrp: 200, discount: 20, unit: '1 kg', weight: 1000, stock: 80, isFeatured: true, tags: ['fruits', 'apples', 'fresh'] },
    { name: 'Fresh Tomatoes', slug: 'fresh-tomatoes-1', description: 'Farm fresh red tomatoes. Essential for Indian cooking, salads and sauces.', brand: 'FreshCart Farms', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1546470427-0d4db154ceb8?w=600' }], price: 30, mrp: 40, discount: 25, unit: '500 g', weight: 500, stock: 200, tags: ['vegetables', 'fresh', 'cooking'] },
    { name: 'Green Capsicum', slug: 'green-capsicum-1', description: 'Fresh and crunchy green bell peppers. Perfect for stir-fry, salads, and pizza toppings.', brand: 'FreshCart Farms', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600' }], price: 35, mrp: 45, discount: 22, unit: '250 g', weight: 250, stock: 120, tags: ['vegetables', 'fresh'] },
    { name: 'Onions', slug: 'onions-1', description: 'Premium quality onions. A kitchen essential for everyday cooking.', brand: 'FreshCart Farms', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600' }], price: 35, mrp: 40, discount: 12, unit: '1 kg', weight: 1000, stock: 300, tags: ['vegetables', 'staple'] },
    { name: 'Potatoes', slug: 'potatoes-1', description: 'Fresh aloo. Versatile vegetable for curries, fries, and snacks.', brand: 'FreshCart Farms', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1518977676601-b53f82ber5f7?w=600' }], price: 30, mrp: 35, discount: 14, unit: '1 kg', weight: 1000, stock: 250, tags: ['vegetables', 'staple'] },
    { name: 'Mangoes (Alphonso)', slug: 'mangoes-alphonso-1', description: 'Premium Ratnagiri Alphonso mangoes. The king of fruits with rich flavor and aroma.', brand: 'Ratnagiri Gold', category: fruits._id, images: [{ url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600' }], price: 450, mrp: 600, discount: 25, unit: '1 dozen', weight: 3000, stock: 40, isFeatured: true, tags: ['fruits', 'premium', 'seasonal'] },

    // Dairy & Bakery
    { name: 'Amul Toned Milk', slug: 'amul-toned-milk-1', description: 'Pasteurized toned milk. Rich in calcium and protein for your daily needs.', brand: 'Amul', category: dairy._id, images: [{ url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600' }], price: 28, mrp: 30, discount: 7, unit: '500 ml', weight: 500, stock: 300, isFeatured: true, tags: ['dairy', 'milk', 'daily'] },
    { name: 'Amul Butter', slug: 'amul-butter-1', description: 'The taste of India. Smooth and creamy butter for bread and cooking.', brand: 'Amul', category: dairy._id, images: [{ url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600' }], price: 56, mrp: 58, discount: 3, unit: '100 g', weight: 100, stock: 150, tags: ['dairy', 'butter'] },
    { name: 'Paneer (Fresh)', slug: 'paneer-fresh-1', description: 'Fresh cottage cheese made from pure milk. Perfect for curries and tikka.', brand: 'Amul', category: dairy._id, images: [{ url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600' }], price: 90, mrp: 100, discount: 10, unit: '200 g', weight: 200, stock: 80, isFeatured: true, tags: ['dairy', 'paneer', 'protein'] },
    { name: 'Brown Bread', slug: 'brown-bread-1', description: 'Whole wheat brown bread. High in fiber and perfect for healthy sandwiches.', brand: 'Harvest Gold', category: dairy._id, images: [{ url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600' }], price: 45, mrp: 50, discount: 10, unit: '400 g', weight: 400, stock: 100, tags: ['bakery', 'bread', 'healthy'] },
    { name: 'Curd (Dahi)', slug: 'curd-dahi-1', description: 'Thick and creamy fresh curd. A daily staple rich in probiotics.', brand: 'Mother Dairy', category: dairy._id, images: [{ url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600' }], price: 35, mrp: 38, discount: 8, unit: '400 g', weight: 400, stock: 200, tags: ['dairy', 'curd', 'daily'] },

    // Beverages
    { name: 'Tata Tea Gold', slug: 'tata-tea-gold-1', description: 'Premium long leaf tea for the perfect morning cup. Rich flavor and aroma.', brand: 'Tata', category: beverages._id, images: [{ url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600' }], price: 220, mrp: 250, discount: 12, unit: '500 g', weight: 500, stock: 100, isFeatured: true, tags: ['tea', 'beverages', 'daily'] },
    { name: 'Nescafe Classic Coffee', slug: 'nescafe-classic-coffee-1', description: 'Instant coffee with rich, smooth taste. Perfect for a quick energizing cup.', brand: 'Nescafe', category: beverages._id, images: [{ url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600' }], price: 275, mrp: 325, discount: 15, unit: '200 g', weight: 200, stock: 90, tags: ['coffee', 'beverages'] },
    { name: 'Real Mango Juice', slug: 'real-mango-juice-1', description: 'Made from real Alphonso mango pulp. No added preservatives.', brand: 'Real', category: beverages._id, images: [{ url: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600' }], price: 99, mrp: 110, discount: 10, unit: '1 L', weight: 1000, stock: 75, tags: ['juice', 'mango', 'beverages'] },
    { name: 'Bisleri Water', slug: 'bisleri-water-1', description: 'Purified drinking water. Safe and clean hydration for the whole family.', brand: 'Bisleri', category: beverages._id, images: [{ url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600' }], price: 20, mrp: 20, discount: 0, unit: '1 L', weight: 1000, stock: 500, tags: ['water', 'beverages'] },

    // Snacks
    { name: "Lay's Classic Salted", slug: 'lays-classic-salted-1', description: 'Crispy potato chips with the perfect amount of salt. Great party snack.', brand: "Lay's", category: snacks._id, images: [{ url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600' }], price: 20, mrp: 20, discount: 0, unit: '52 g', weight: 52, stock: 200, tags: ['chips', 'snacks', 'party'] },
    { name: 'Parle-G Biscuits', slug: 'parle-g-biscuits-1', description: 'India\'s favorite glucose biscuit. The perfect tea-time companion.', brand: 'Parle', category: snacks._id, images: [{ url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600' }], price: 10, mrp: 10, discount: 0, unit: '100 g', weight: 100, stock: 400, tags: ['biscuits', 'snacks', 'tea-time'] },
    { name: 'Haldirams Aloo Bhujia', slug: 'haldirams-aloo-bhujia-1', description: 'Crispy and spicy aloo bhujia namkeen. Authentic Indian snack.', brand: 'Haldirams', category: snacks._id, images: [{ url: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600' }], price: 85, mrp: 95, discount: 11, unit: '200 g', weight: 200, stock: 120, isFeatured: true, tags: ['namkeen', 'snacks', 'indian'] },
    { name: 'Dark Fantasy Choco Fills', slug: 'dark-fantasy-choco-fills-1', description: 'Premium chocolate filled cookies. Rich, indulgent and delicious.', brand: 'Sunfeast', category: snacks._id, images: [{ url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600' }], price: 40, mrp: 40, discount: 0, unit: '75 g', weight: 75, stock: 150, tags: ['biscuits', 'chocolate', 'premium'] },

    // Staples
    { name: 'India Gate Basmati Rice', slug: 'india-gate-basmati-rice-1', description: 'Premium aged basmati rice. Long grain, aromatic and fluffy when cooked.', brand: 'India Gate', category: staples._id, images: [{ url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600' }], price: 399, mrp: 450, discount: 11, unit: '5 kg', weight: 5000, stock: 60, isFeatured: true, tags: ['rice', 'basmati', 'staple'] },
    { name: 'Toor Dal (Arhar)', slug: 'toor-dal-arhar-1', description: 'Premium unpolished toor dal. Rich in protein, a daily staple in Indian households.', brand: 'Tata Sampann', category: staples._id, images: [{ url: 'https://images.unsplash.com/photo-1612257416648-ee7a6c533b4f?w=600' }], price: 155, mrp: 175, discount: 11, unit: '1 kg', weight: 1000, stock: 100, tags: ['dal', 'pulses', 'protein'] },
    { name: 'Fortune Sunflower Oil', slug: 'fortune-sunflower-oil-1', description: 'Light and healthy cooking oil. Rich in Vitamin E, suitable for everyday cooking.', brand: 'Fortune', category: staples._id, images: [{ url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600' }], price: 175, mrp: 199, discount: 12, unit: '1 L', weight: 1000, stock: 90, tags: ['oil', 'cooking', 'healthy'] },
    { name: 'Aashirvaad Whole Wheat Atta', slug: 'aashirvaad-atta-1', description: 'India\'s most loved atta. Makes soft rotis every time.', brand: 'Aashirvaad', category: staples._id, images: [{ url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600' }], price: 270, mrp: 310, discount: 13, unit: '5 kg', weight: 5000, stock: 70, isFeatured: true, tags: ['atta', 'flour', 'staple'] },
    { name: 'Sugar', slug: 'sugar-1', description: 'Fine grain white sugar. Essential sweetener for cooking and beverages.', brand: 'Trust', category: staples._id, images: [{ url: 'https://images.unsplash.com/photo-1581268566803-64e59b031ef6?w=600' }], price: 45, mrp: 48, discount: 6, unit: '1 kg', weight: 1000, stock: 200, tags: ['sugar', 'staple', 'daily'] },
    { name: 'Everest Garam Masala', slug: 'everest-garam-masala-1', description: 'Aromatic blend of spices for authentic Indian flavors in your dishes.', brand: 'Everest', category: staples._id, images: [{ url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600' }], price: 72, mrp: 80, discount: 10, unit: '100 g', weight: 100, stock: 130, tags: ['spices', 'masala', 'cooking'] },

    // Personal Care
    { name: 'Dove Soap Bar', slug: 'dove-soap-bar-1', description: 'Moisturizing beauty bar with 1/4 moisturizing cream. Gentle cleansing for soft skin.', brand: 'Dove', category: personalCare._id, images: [{ url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=600' }], price: 55, mrp: 62, discount: 11, unit: '100 g', weight: 100, stock: 180, tags: ['soap', 'personal-care', 'skin'] },
    { name: 'Head & Shoulders Shampoo', slug: 'head-shoulders-shampoo-1', description: 'Anti-dandruff shampoo for clean, flake-free hair with great fragrance.', brand: 'Head & Shoulders', category: personalCare._id, images: [{ url: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=600' }], price: 199, mrp: 230, discount: 13, unit: '340 ml', weight: 340, stock: 70, tags: ['shampoo', 'hair-care'] },
    { name: 'Colgate MaxFresh Toothpaste', slug: 'colgate-maxfresh-1', description: 'Cooling crystal toothpaste for fresh breath and strong teeth.', brand: 'Colgate', category: personalCare._id, images: [{ url: 'https://images.unsplash.com/photo-1628359355624-855f54693dfe?w=600' }], price: 95, mrp: 105, discount: 10, unit: '150 g', weight: 150, stock: 140, tags: ['toothpaste', 'oral-care'] },

    // Cleaning
    { name: 'Surf Excel Detergent', slug: 'surf-excel-detergent-1', description: 'Tough stain removal powder. Keeps clothes bright and fresh wash after wash.', brand: 'Surf Excel', category: cleaning._id, images: [{ url: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=600' }], price: 199, mrp: 225, discount: 12, unit: '1 kg', weight: 1000, stock: 85, tags: ['detergent', 'cleaning', 'laundry'] },
    { name: 'Vim Dishwash Liquid', slug: 'vim-dishwash-liquid-1', description: 'Powerful grease cutting dishwash liquid with lemon fragrance.', brand: 'Vim', category: cleaning._id, images: [{ url: 'https://images.unsplash.com/photo-1585441695325-21557f28e53b?w=600' }], price: 120, mrp: 135, discount: 11, unit: '500 ml', weight: 500, stock: 95, tags: ['dishwash', 'cleaning', 'kitchen'] },
  ]);

  console.log(`Created ${products.length} products`);

  // Create coupons
  await Coupon.insertMany([
    {
      code: 'WELCOME50',
      description: 'Get ₹50 off on your first order',
      discountType: 'fixed',
      discountValue: 50,
      minOrderAmount: 300,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 1000,
      perUserLimit: 1,
      isActive: true,
    },
    {
      code: 'FRESH20',
      description: 'Get 20% off up to ₹100',
      discountType: 'percentage',
      discountValue: 20,
      minOrderAmount: 500,
      maxDiscount: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      usageLimit: 500,
      perUserLimit: 2,
      isActive: true,
    },
    {
      code: 'SAVE100',
      description: 'Flat ₹100 off on orders above ₹799',
      discountType: 'fixed',
      discountValue: 100,
      minOrderAmount: 799,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  ]);

  console.log('Created 3 coupons');

  // Create warehouse
  await Warehouse.create({
    name: 'Mumbai Central Warehouse',
    code: 'WH-MUM-01',
    address: { addressLine1: '45, Industrial Area', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    location: { type: 'Point', coordinates: [72.8777, 19.076] },
    serviceablePincodes: ['400001', '400002', '400003', '400004', '400005', '400006', '400007', '400008', '400009', '400010'],
    deliveryRadius: 20,
    manager: admin._id,
    inventory: products.map((p) => ({ product: p._id, stock: p.stock, lowStockThreshold: 10 })),
  });

  console.log('Created warehouse');

  console.log('\n========================================');
  console.log('  SEED COMPLETE!');
  console.log('========================================');
  console.log('\n  Admin Login:');
  console.log('  Email:    admin@freshcart.com');
  console.log('  Password: admin123');
  console.log('\n  User Login:');
  console.log('  Email:    harshil@test.com');
  console.log('  Password: test123');
  console.log('\n  Coupon Codes: WELCOME50, FRESH20, SAVE100');
  console.log('========================================\n');

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
