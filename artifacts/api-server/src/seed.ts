import bcrypt from "bcryptjs";
import { db, usersTable, categoriesTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // Admin user
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, "admin@store.com")).limit(1);
  if (!existing[0]) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await db.insert(usersTable).values({ name: "Admin", email: "admin@store.com", passwordHash, role: "admin" });
    console.log("✅ Admin user created — email: admin@store.com | password: admin123");
  } else {
    console.log("ℹ️  Admin user already exists");
  }

  // Categories
  const categoriesData = [
    { name: "إلكترونيات", slug: "electronics", description: "أجهزة إلكترونية وتقنية", imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80" },
    { name: "ملابس", slug: "clothing", description: "أزياء رجالية ونسائية", imageUrl: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=80" },
    { name: "مستلزمات المنزل", slug: "home", description: "ديكور ومستلزمات منزلية", imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80" },
    { name: "رياضة وترفيه", slug: "sports", description: "معدات رياضية وترفيهية", imageUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&q=80" },
    { name: "كتب وتعليم", slug: "books", description: "كتب ومواد تعليمية", imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=80" },
    { name: "جمال وعناية", slug: "beauty", description: "منتجات العناية الشخصية", imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80" },
  ];

  const savedCats: Record<string, number> = {};
  for (const cat of categoriesData) {
    const exists = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, cat.slug)).limit(1);
    if (!exists[0]) {
      const [c] = await db.insert(categoriesTable).values(cat).returning();
      savedCats[cat.slug] = c.id;
      console.log(`✅ Category: ${cat.name}`);
    } else {
      savedCats[cat.slug] = exists[0].id;
    }
  }

  // Products
  const productsData = [
    {
      name: "سماعات لاسلكية فاخرة", slug: "wireless-headphones-pro", categorySlug: "electronics",
      description: "سماعات ستيريو لاسلكية عالية الجودة مع خاصية إلغاء الضوضاء. بطارية تدوم 30 ساعة.",
      price: "299.99", comparePrice: "399.99", stock: 45, sku: "ELEC-001",
      images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "هاتف ذكي أنيق", slug: "smart-phone-elite", categorySlug: "electronics",
      description: "هاتف ذكي بشاشة 6.7 بوصة AMOLED وكاميرا 108 ميجابكسل وبطارية 5000 مللي أمبير.",
      price: "1299.00", comparePrice: "1499.00", stock: 20, sku: "ELEC-002",
      images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "ساعة ذكية رياضية", slug: "smart-watch-sport", categorySlug: "electronics",
      description: "ساعة ذكية مقاومة للماء مع تتبع اللياقة البدنية ومراقبة معدل ضربات القلب.",
      price: "199.99", comparePrice: null, stock: 60, sku: "ELEC-003",
      images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "قميص كلاسيكي فاخر", slug: "classic-luxury-shirt", categorySlug: "clothing",
      description: "قميص قطن 100% بقصة أنيقة مناسبة للعمل والمناسبات الرسمية.",
      price: "89.99", comparePrice: "120.00", stock: 100, sku: "CLO-001",
      images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80"],
      featured: false, status: "active" as const,
    },
    {
      name: "حقيبة جلدية فاخرة", slug: "luxury-leather-bag", categorySlug: "clothing",
      description: "حقيبة جلد طبيعي بتصميم عصري متعدد الجيوب مناسبة للرجال والنساء.",
      price: "349.00", comparePrice: "450.00", stock: 15, sku: "CLO-002",
      images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "كنبة راحة عصرية", slug: "modern-comfort-sofa", categorySlug: "home",
      description: "كنبة ثلاثية مريحة بتصميم عصري، قماش عالي الجودة متوفر بألوان متعددة.",
      price: "1799.00", comparePrice: "2200.00", stock: 8, sku: "HOME-001",
      images: ["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "طقم أدوات الطهي", slug: "cooking-tools-set", categorySlug: "home",
      description: "طقم أدوات طهي من الفولاذ المقاوم للصدأ 12 قطعة مثالي للمطبخ العصري.",
      price: "249.99", comparePrice: null, stock: 35, sku: "HOME-002",
      images: ["https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&q=80"],
      featured: false, status: "active" as const,
    },
    {
      name: "مجموعة دمبل رياضية", slug: "sports-dumbbell-set", categorySlug: "sports",
      description: "مجموعة أوزان قابلة للتعديل من 2 إلى 24 كيلوجرام مثالية للتمرين المنزلي.",
      price: "599.00", comparePrice: "750.00", stock: 25, sku: "SPO-001",
      images: ["https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&q=80"],
      featured: false, status: "active" as const,
    },
    {
      name: "كتاب فن التعامل مع الناس", slug: "book-art-of-dealing", categorySlug: "books",
      description: "أفضل مبيعات 2024 — دليلك الشامل لبناء علاقات ناجحة وتطوير مهارات التواصل.",
      price: "49.99", comparePrice: "65.00", stock: 200, sku: "BOO-001",
      images: ["https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80"],
      featured: false, status: "active" as const,
    },
    {
      name: "مجموعة العناية بالبشرة الطبيعية", slug: "natural-skincare-set", categorySlug: "beauty",
      description: "طقم كامل للعناية بالبشرة من مكونات طبيعية 100%: غسول، تونر، مرطب، كريم ليلي.",
      price: "189.00", comparePrice: "230.00", stock: 50, sku: "BEA-001",
      images: ["https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "لابتوب للمحترفين", slug: "professional-laptop", categorySlug: "electronics",
      description: "لابتوب للمحترفين بمعالج Intel Core i9، ذاكرة 32GB، SSD 1TB وشاشة 4K OLED.",
      price: "3499.00", comparePrice: "3999.00", stock: 10, sku: "ELEC-004",
      images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80"],
      featured: true, status: "active" as const,
    },
    {
      name: "عطر فاخر برائحة شرقية", slug: "luxury-oriental-perfume", categorySlug: "beauty",
      description: "عطر فاخر بنكهة عودية شرقية دافئة، يدوم أكثر من 12 ساعة. حجم 100ml.",
      price: "259.00", comparePrice: null, stock: 30, sku: "BEA-002",
      images: ["https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80"],
      featured: false, status: "active" as const,
    },
  ];

  for (const p of productsData) {
    const exists = await db.select().from(productsTable).where(eq(productsTable.slug, p.slug)).limit(1);
    if (!exists[0]) {
      const { categorySlug, ...rest } = p;
      const catId = savedCats[categorySlug];
      await db.insert(productsTable).values({ ...rest, categoryId: catId || null });
      console.log(`✅ Product: ${p.name}`);
    }
  }

  console.log("🎉 Seeding complete!");
  process.exit(0);
}

seed().catch((err) => { console.error("❌ Seed error:", err); process.exit(1); });
