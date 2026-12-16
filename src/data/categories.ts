
import type { Category } from "@/types/category";
import type { LanguageCode } from "@/types/locale";

export const categories: Category[] = [
  {
    id: "cat-1",
    slug: "clothing",
    name: "الملابس",
    description: "اكتشف أحدث صيحات الملابس للرجال والنساء.",
    image: "/images/categories/clothing.webp",
    isFeatured: true,
  },
  {
    id: "cat-2",
    slug: "electronics",
    name: "الإلكترونيات",
    description: "أحدث الأجهزة والإلكترونيات.",
    image: "/images/categories/electronics.webp",
    isFeatured: true,
  },
  {
    id: "cat-3",
    slug: "shoes",
    name: "الأحذية",
    description: "أحذية تناسب جميع الأذواق والمناسبات.",
    image: "/images/categories/shoes.webp",
    isFeatured: true,
  },
  {
    id: "cat-4",
    slug: "home-kitchen",
    name: "المنزل والمطبخ",
    description: "كل ما تحتاجه لمنزلك ومطبخك.",
    image: "/images/categories/home-kitchen.webp",
    isFeatured: true,
  },
  {
    id: "cat-5",
    slug: "beauty",
    name: "الجمال والعناية",
    description: "منتجات الجمال والعناية الشخصية.",
    image: "/images/categories/beauty.webp",
    isFeatured: true,
  },
  {
    id: "cat-6",
    slug: "sports",
    name: "الرياضة",
    description: "معدات وأدوات رياضية متنوعة.",
    image: "/images/categories/sports.webp",
    isFeatured: true,
  },
];

const categoryTranslations: Record<
  LanguageCode,
  Record<string, { name: string; description: string }>
> = {
  ar: {
    clothing: {
      name: "الملابس",
      description: "اكتشف أحدث صيحات الملابس للرجال والنساء.",
    },
    electronics: {
      name: "الإلكترونيات",
      description: "أحدث الأجهزة والإلكترونيات.",
    },
    shoes: {
      name: "الأحذية",
      description: "أحذية تناسب جميع الأذواق والمناسبات.",
    },
    "home-kitchen": {
      name: "المنزل والمطبخ",
      description: "كل ما تحتاجه لمنزلك ومطبخك.",
    },
    beauty: {
      name: "الجمال والعناية",
      description: "منتجات الجمال والعناية الشخصية.",
    },
    sports: {
      name: "الرياضة",
      description: "معدات وأدوات رياضية متنوعة.",
    },
  },

  en: {
    clothing: {
      name: "Clothing",
      description: "Discover the latest clothing trends for men and women.",
    },
    electronics: {
      name: "Electronics",
      description: "Explore the latest devices and electronics.",
    },
    shoes: {
      name: "Shoes",
      description: "Shoes for every style and occasion.",
    },
    "home-kitchen": {
      name: "Home & Kitchen",
      description: "Everything you need for your home and kitchen.",
    },
    beauty: {
      name: "Beauty & Care",
      description: "Beauty and personal care products.",
    },
    sports: {
      name: "Sports",
      description: "A variety of sports equipment and accessories.",
    },
  },

  fr: {
    clothing: {
      name: "Vêtements",
      description: "Découvrez les dernières tendances pour hommes et femmes.",
    },
    electronics: {
      name: "Électronique",
      description: "Découvrez les derniers appareils électroniques.",
    },
    shoes: {
      name: "Chaussures",
      description: "Des chaussures pour tous les styles et toutes les occasions.",
    },
    "home-kitchen": {
      name: "Maison et cuisine",
      description: "Tout ce dont vous avez besoin pour votre maison et votre cuisine.",
    },
    beauty: {
      name: "Beauté et soins",
      description: "Produits de beauté et de soins personnels.",
    },
    sports: {
      name: "Sport",
      description: "Une variété d'équipements et d'accessoires sportifs.",
    },
  },

  es: {
    clothing: {
      name: "Ropa",
      description: "Descubre las últimas tendencias de moda para hombres y mujeres.",
    },
    electronics: {
      name: "Electrónica",
      description: "Descubre los últimos dispositivos y productos electrónicos.",
    },
    shoes: {
      name: "Calzado",
      description: "Calzado para todos los estilos y ocasiones.",
    },
    "home-kitchen": {
      name: "Hogar y cocina",
      description: "Todo lo que necesitas para tu hogar y cocina.",
    },
    beauty: {
      name: "Belleza y cuidado",
      description: "Productos de belleza y cuidado personal.",
    },
    sports: {
      name: "Deportes",
      description: "Una variedad de equipos y accesorios deportivos.",
    },
  },

  de: {
    clothing: {
      name: "Kleidung",
      description: "Entdecke die neuesten Modetrends für Damen und Herren.",
    },
    electronics: {
      name: "Elektronik",
      description: "Entdecke die neuesten Geräte und Elektronikprodukte.",
    },
    shoes: {
      name: "Schuhe",
      description: "Schuhe für jeden Stil und jeden Anlass.",
    },
    "home-kitchen": {
      name: "Haus & Küche",
      description: "Alles, was du für dein Zuhause und deine Küche brauchst.",
    },
    beauty: {
      name: "Beauty & Pflege",
      description: "Beauty- und Körperpflegeprodukte.",
    },
    sports: {
      name: "Sport",
      description: "Eine Auswahl an Sportgeräten und Zubehör.",
    },
  },

  tr: {
    clothing: {
      name: "Giyim",
      description: "Kadınlar ve erkekler için en yeni giyim trendlerini keşfedin.",
    },
    electronics: {
      name: "Elektronik",
      description: "En yeni cihazları ve elektronik ürünleri keşfedin.",
    },
    shoes: {
      name: "Ayakkabılar",
      description: "Her tarza ve her duruma uygun ayakkabılar.",
    },
    "home-kitchen": {
      name: "Ev ve Mutfak",
      description: "Eviniz ve mutfağınız için ihtiyacınız olan her şey.",
    },
    beauty: {
      name: "Güzellik ve Bakım",
      description: "Güzellik ve kişisel bakım ürünleri.",
    },
    sports: {
      name: "Spor",
      description: "Çeşitli spor ekipmanları ve aksesuarları.",
    },
  },

  zh: {
    clothing: {
      name: "服装",
      description: "探索男女最新服装潮流。",
    },
    electronics: {
      name: "电子产品",
      description: "探索最新的电子设备和产品。",
    },
    shoes: {
      name: "鞋类",
      description: "适合各种风格和场合的鞋子。",
    },
    "home-kitchen": {
      name: "家居与厨房",
      description: "满足您家居和厨房需求的一切用品。",
    },
    beauty: {
      name: "美容与护理",
      description: "美容和个人护理产品。",
    },
    sports: {
      name: "运动",
      description: "各种运动器材和配件。",
    },
  },

  ja: {
    clothing: {
      name: "衣類",
      description: "メンズ・レディースの最新ファッショントレンドをご覧ください。",
    },
    electronics: {
      name: "電子機器",
      description: "最新の電子機器や製品をご覧ください。",
    },
    shoes: {
      name: "シューズ",
      description: "あらゆるスタイルやシーンに合う靴。",
    },
    "home-kitchen": {
      name: "ホーム・キッチン",
      description: "ご自宅やキッチンに必要なあらゆる商品。",
    },
    beauty: {
      name: "美容・ケア",
      description: "美容・パーソナルケア用品。",
    },
    sports: {
      name: "スポーツ",
      description: "さまざまなスポーツ用品やアクセサリー。",
    },
  },

  pt: {
    clothing: {
      name: "Roupas",
      description: "Descubra as últimas tendências de roupas para homens e mulheres.",
    },
    electronics: {
      name: "Eletrônicos",
      description: "Explore os dispositivos e produtos eletrônicos mais recentes.",
    },
    shoes: {
      name: "Calçados",
      description: "Calçados para todos os estilos e ocasiões.",
    },
    "home-kitchen": {
      name: "Casa e cozinha",
      description: "Tudo o que você precisa para sua casa e cozinha.",
    },
    beauty: {
      name: "Beleza e cuidados",
      description: "Produtos de beleza e cuidados pessoais.",
    },
    sports: {
      name: "Esportes",
      description: "Uma variedade de equipamentos e acessórios esportivos.",
    },
  },
};

export function getCategoryTranslation(
  slug: string,
  language: LanguageCode
) {
  return categoryTranslations[language][slug];
}
