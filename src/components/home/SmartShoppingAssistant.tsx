
"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/types/product";
import type { LanguageCode } from "@/types/locale";

import { useAppSelector } from "@/store/hooks";
import { selectProducts } from "@/features/products/productsSlice";
import { selectLanguage } from "@/features/settings/settingsSlice";

import { categories, getCategoryTranslation } from "@/data/categories";
import { getProductTranslation } from "@/data/productTranslations";
import { getSmartShoppingRecommendations } from "@/lib/smartShopping";
import { usePriceFormatter } from "@/hooks/usePriceFormatter";

import AddToCartButton from "./AddToCartButton";
import styles from "./SmartShoppingAssistant.module.css";

type Tab = "home" | "search" | "messages" | "help";

type ChatIntent =
  | "greeting"
  | "thanks"
  | "howAreYou"
  | "identity"
  | "capabilities"
  | "goodbye"
  | "help"
  | "store"
  | "shipping"
  | "payment"
  | "returns"
  | "privacy"
  | "contact"
  | "orderStatus"
  | "availability"
  | "discount"
  | "fallback";

interface ChatProduct {
  product: Product;
  score: number;
}

interface ChatMessage {
  id: number;
  role: "assistant" | "user";
  text: string;
  products?: ChatProduct[];
  isWelcome?: boolean;
}

interface ChatLanguageData {
  intents: Partial<Record<ChatIntent, string[]>>;
  replies: Partial<Record<ChatIntent, string[]>>;
}

type ServiceIntent =
  | "shipping"
  | "payment"
  | "returns"
  | "privacy"
  | "contact"
  | "orderStatus"
  | "availability"
  | "discount";

const uiTranslations: Record<
  LanguageCode,
  {
    title: string;
    subtitle: string;
    home: string;
    search: string;
    messages: string;
    help: string;
    welcome: string;
    homeDescription: string;
    exploreCategories: string;
    popularProducts: string;
    searchTitle: string;
    searchDescription: string;
    searchPlaceholder: string;
    searchButton: string;
    searchEmpty: string;
    messagesTitle: string;
    messagesDescription: string;
    messagePlaceholder: string;
    send: string;
    assistantWelcome: string;
    noResults: string;
    resultsFound: string;
    match: string;
    viewProduct: string;
    helpTitle: string;
    helpDescription: string;
    helpItems: { question: string; answer: string }[];
    online: string;
    close: string;
    poweredBy: string;
    allCategories: string;
  }
> = {
  ar: {
    title: "مساعد LUNEX الذكي",
    subtitle: "رفيقك الذكي للتسوق",
    home: "الرئيسية",
    search: "البحث",
    messages: "المحادثات",
    help: "المساعدة",
    welcome: "أهلاً بك في LUNEX! 👋",
    homeDescription:
      "أنا مساعدك الشخصي للتسوق. أخبرني بما تبحث عنه وسأساعدك في العثور على المنتجات المناسبة.",
    exploreCategories: "استكشف الأقسام",
    popularProducts: "ابدأ البحث عن منتجك",
    searchTitle: "ابحث عن منتجك",
    searchDescription: "اكتب اسم المنتج أو وصفه أو المواصفات التي تريدها.",
    searchPlaceholder: "مثلاً: تيشيرت أسود أو حذاء رياضي...",
    searchButton: "بحث",
    searchEmpty: "اكتب شيئاً للبحث عن المنتجات.",
    messagesTitle: "تحدث مع مساعد LUNEX",
    messagesDescription: "اكتب رسالتك وسأحاول مساعدتك.",
    messagePlaceholder: "اكتب رسالتك هنا...",
    send: "إرسال",
    assistantWelcome:
      "مرحباً! 👋 أنا مساعد LUNEX. تقدر تتكلم معايا وتسألني عن المتجر أو المنتجات، أو تطلب مني أساعدك في اختيار منتج مناسب.",
    noResults:
      "لم أجد منتجات مناسبة لبحثك. جرّب كلمات أخرى أو وصفاً مختلفاً.",
    resultsFound: "وجدت لك بعض المنتجات التي قد تناسب طلبك! ✨",
    match: "توافق",
    viewProduct: "عرض المنتج",
    helpTitle: "كيف يمكنني مساعدتك؟",
    helpDescription: "إليك بعض المعلومات التي تساعدك على استخدام المساعد.",
    helpItems: [
      {
        question: "كيف أبحث عن منتج؟",
        answer:
          "افتح تبويب البحث واكتب اسم المنتج أو وصفه، وستظهر لك المنتجات المناسبة.",
      },
      {
        question: "كيف أتحدث مع المساعد؟",
        answer:
          "افتح المحادثات واكتب رسالتك بشكل طبيعي. يمكنك السؤال عن المتجر أو طلب اقتراحات للمنتجات.",
      },
      {
        question: "هل يمكنني إضافة منتج للسلة؟",
        answer:
          "نعم، يمكنك استخدام زر إضافة للسلة الموجود أسفل كل منتج مقترح.",
      },
      {
        question: "كيف أختار قسماً معيناً؟",
        answer:
          "يمكنك اختيار القسم من الصفحة الرئيسية أو وصف ما تبحث عنه مباشرة في رسالة للمساعد.",
      },
    ],
    online: "متصل الآن",
    close: "إغلاق",
    poweredBy: "مدعوم بواسطة LUNEX",
    allCategories: "كل الأقسام",
  },

  en: {
    title: "LUNEX Smart Assistant",
    subtitle: "Your smart shopping companion",
    home: "Home",
    search: "Search",
    messages: "Messages",
    help: "Help",
    welcome: "Welcome to LUNEX! 👋",
    homeDescription:
      "I'm your personal shopping assistant. Tell me what you're looking for and I'll help you find suitable products.",
    exploreCategories: "Explore categories",
    popularProducts: "Start exploring products",
    searchTitle: "Find your product",
    searchDescription: "Search by product name, description, or features.",
    searchPlaceholder: "Example: black t-shirt or sports shoes...",
    searchButton: "Search",
    searchEmpty: "Enter something to search for products.",
    messagesTitle: "Chat with LUNEX",
    messagesDescription: "Send me a message and I'll try to help.",
    messagePlaceholder: "Write your message...",
    send: "Send",
    assistantWelcome:
      "Hello! 👋 I'm the LUNEX assistant. You can chat with me, ask about the store, or get help finding products.",
    noResults: "I couldn't find suitable products. Try different keywords.",
    resultsFound: "Here are some products you might like! ✨",
    match: "Match",
    viewProduct: "View product",
    helpTitle: "How can I help?",
    helpDescription: "Here is some information about using the assistant.",
    helpItems: [
      {
        question: "How do I search?",
        answer: "Open Search and enter a product name or description.",
      },
      {
        question: "How do I chat?",
        answer:
          "Open Messages and write naturally. You can ask about the store or request product recommendations.",
      },
      {
        question: "Can I add products to my cart?",
        answer: "Yes. Use the Add to Cart button on a recommended product.",
      },
      {
        question: "How do I choose a category?",
        answer: "Choose a category from Home or mention it in your message.",
      },
    ],
    online: "Online",
    close: "Close",
    poweredBy: "Powered by LUNEX",
    allCategories: "All categories",
  },

  fr: {
    title: "Assistant intelligent LUNEX",
    subtitle: "Votre compagnon shopping",
    home: "Accueil",
    search: "Recherche",
    messages: "Messages",
    help: "Aide",
    welcome: "Bienvenue chez LUNEX ! 👋",
    homeDescription:
      "Je suis votre assistant shopping. Dites-moi ce que vous cherchez.",
    exploreCategories: "Explorer les catégories",
    popularProducts: "Commencer à explorer",
    searchTitle: "Trouvez votre produit",
    searchDescription: "Recherchez par nom, description ou caractéristiques.",
    searchPlaceholder: "Exemple : t-shirt noir...",
    searchButton: "Rechercher",
    searchEmpty: "Saisissez quelque chose pour rechercher.",
    messagesTitle: "Discuter avec LUNEX",
    messagesDescription: "Envoyez-moi un message.",
    messagePlaceholder: "Écrivez votre message...",
    send: "Envoyer",
    assistantWelcome:
      "Bonjour ! 👋 Je suis l'assistant LUNEX. Vous pouvez me parler, poser des questions sur la boutique ou demander des suggestions de produits.",
    noResults: "Aucun produit trouvé. Essayez d'autres mots-clés.",
    resultsFound: "Voici quelques produits pour vous ! ✨",
    match: "Correspondance",
    viewProduct: "Voir le produit",
    helpTitle: "Comment puis-je vous aider ?",
    helpDescription: "Informations sur l'utilisation de l'assistant.",
    helpItems: [
      {
        question: "Comment rechercher ?",
        answer: "Ouvrez Recherche et saisissez le nom du produit.",
      },
      {
        question: "Comment discuter ?",
        answer: "Ouvrez Messages et écrivez votre question naturellement.",
      },
      {
        question: "Puis-je ajouter au panier ?",
        answer: "Oui, utilisez le bouton d'ajout au panier.",
      },
      {
        question: "Comment choisir une catégorie ?",
        answer: "Choisissez une catégorie sur l'accueil.",
      },
    ],
    online: "En ligne",
    close: "Fermer",
    poweredBy: "Propulsé par LUNEX",
    allCategories: "Toutes les catégories",
  },

  es: {
    title: "Asistente inteligente LUNEX",
    subtitle: "Tu compañero de compras",
    home: "Inicio",
    search: "Buscar",
    messages: "Mensajes",
    help: "Ayuda",
    welcome: "¡Bienvenido a LUNEX! 👋",
    homeDescription:
      "Soy tu asistente de compras. Dime qué buscas y te ayudaré a encontrar productos.",
    exploreCategories: "Explorar categorías",
    popularProducts: "Comienza a explorar",
    searchTitle: "Encuentra tu producto",
    searchDescription: "Busca por nombre, descripción o características.",
    searchPlaceholder: "Ejemplo: camiseta negra...",
    searchButton: "Buscar",
    searchEmpty: "Escribe algo para buscar.",
    messagesTitle: "Habla con LUNEX",
    messagesDescription: "Cuéntame qué necesitas.",
    messagePlaceholder: "Escribe tu mensaje...",
    send: "Enviar",
    assistantWelcome:
      "¡Hola! 👋 Soy el asistente de LUNEX. Puedes conversar conmigo, preguntar sobre la tienda o pedir recomendaciones de productos.",
    noResults: "No encontré productos adecuados. Prueba otras palabras.",
    resultsFound: "¡Aquí tienes algunos productos! ✨",
    match: "Coincidencia",
    viewProduct: "Ver producto",
    helpTitle: "¿Cómo puedo ayudarte?",
    helpDescription: "Información sobre el asistente.",
    helpItems: [
      {
        question: "¿Cómo busco?",
        answer: "Abre Buscar e introduce el nombre del producto.",
      },
      {
        question: "¿Cómo chateo?",
        answer: "Abre Mensajes y escribe tu pregunta.",
      },
      {
        question: "¿Puedo añadir al carrito?",
        answer: "Sí, utiliza el botón Añadir al carrito.",
      },
      {
        question: "¿Cómo elijo una categoría?",
        answer: "Elige una categoría desde Inicio.",
      },
    ],
    online: "En línea",
    close: "Cerrar",
    poweredBy: "Desarrollado por LUNEX",
    allCategories: "Todas las categorías",
  },

  de: {
    title: "LUNEX Einkaufsassistent",
    subtitle: "Dein smarter Einkaufsbegleiter",
    home: "Startseite",
    search: "Suche",
    messages: "Nachrichten",
    help: "Hilfe",
    welcome: "Willkommen bei LUNEX! 👋",
    homeDescription:
      "Ich bin dein Einkaufsassistent. Beschreibe, was du suchst.",
    exploreCategories: "Kategorien entdecken",
    popularProducts: "Produkte entdecken",
    searchTitle: "Finde dein Produkt",
    searchDescription: "Suche nach Name, Beschreibung oder Eigenschaften.",
    searchPlaceholder: "Beispiel: schwarzes T-Shirt...",
    searchButton: "Suchen",
    searchEmpty: "Gib etwas zum Suchen ein.",
    messagesTitle: "Chat mit LUNEX",
    messagesDescription: "Beschreibe, was du benötigst.",
    messagePlaceholder: "Nachricht schreiben...",
    send: "Senden",
    assistantWelcome:
      "Hallo! 👋 Ich bin der LUNEX-Assistent. Du kannst mit mir chatten, Fragen zum Shop stellen oder Produktempfehlungen erhalten.",
    noResults: "Keine passenden Produkte gefunden. Versuche andere Suchbegriffe.",
    resultsFound: "Hier sind einige passende Produkte! ✨",
    match: "Treffer",
    viewProduct: "Produkt ansehen",
    helpTitle: "Wie kann ich helfen?",
    helpDescription: "Informationen zur Verwendung des Assistenten.",
    helpItems: [
      {
        question: "Wie suche ich?",
        answer: "Öffne Suche und gib einen Produktnamen ein.",
      },
      {
        question: "Wie chatte ich?",
        answer: "Öffne Nachrichten und schreibe deine Frage.",
      },
      {
        question: "Kann ich Produkte hinzufügen?",
        answer: "Ja, nutze die Schaltfläche zum Warenkorb.",
      },
      {
        question: "Wie wähle ich eine Kategorie?",
        answer: "Wähle eine Kategorie auf der Startseite.",
      },
    ],
    online: "Online",
    close: "Schließen",
    poweredBy: "Powered by LUNEX",
    allCategories: "Alle Kategorien",
  },

  tr: {
    title: "LUNEX Akıllı Asistan",
    subtitle: "Akıllı alışveriş yardımcınız",
    home: "Ana Sayfa",
    search: "Ara",
    messages: "Mesajlar",
    help: "Yardım",
    welcome: "LUNEX'e hoş geldiniz! 👋",
    homeDescription:
      "Alışveriş asistanınızım. Aradığınız ürünü bana anlatın.",
    exploreCategories: "Kategorileri keşfet",
    popularProducts: "Ürünleri keşfet",
    searchTitle: "Ürününüzü bulun",
    searchDescription: "Ürün adı veya açıklamasıyla arayın.",
    searchPlaceholder: "Örnek: siyah tişört...",
    searchButton: "Ara",
    searchEmpty: "Aramak için bir şey yazın.",
    messagesTitle: "LUNEX ile sohbet",
    messagesDescription: "İhtiyacınızı anlatın.",
    messagePlaceholder: "Mesajınızı yazın...",
    send: "Gönder",
    assistantWelcome:
      "Merhaba! 👋 Ben LUNEX alışveriş asistanıyım. Benimle sohbet edebilir, mağaza hakkında soru sorabilir veya ürün önerisi isteyebilirsiniz.",
    noResults: "Uygun ürün bulunamadı. Farklı kelimeler deneyin.",
    resultsFound: "İşte sizin için bazı ürünler! ✨",
    match: "Eşleşme",
    viewProduct: "Ürünü görüntüle",
    helpTitle: "Size nasıl yardımcı olabilirim?",
    helpDescription: "Asistanı kullanma bilgileri.",
    helpItems: [
      {
        question: "Nasıl arama yaparım?",
        answer: "Ara sekmesini açıp ürün adını yazın.",
      },
      {
        question: "Nasıl sohbet ederim?",
        answer: "Mesajlar sekmesinde sorunuzu yazın.",
      },
      {
        question: "Sepete ekleyebilir miyim?",
        answer: "Evet, Sepete Ekle düğmesini kullanın.",
      },
      {
        question: "Kategori nasıl seçilir?",
        answer: "Ana Sayfa bölümünden kategori seçin.",
      },
    ],
    online: "Çevrimiçi",
    close: "Kapat",
    poweredBy: "LUNEX tarafından desteklenmektedir",
    allCategories: "Tüm kategoriler",
  },

  zh: {
    title: "LUNEX 智能购物助手",
    subtitle: "您的智能购物伙伴",
    home: "首页",
    search: "搜索",
    messages: "消息",
    help: "帮助",
    welcome: "欢迎来到 LUNEX！👋",
    homeDescription: "我是您的购物助手。告诉我您正在寻找什么。",
    exploreCategories: "探索类别",
    popularProducts: "开始探索商品",
    searchTitle: "查找商品",
    searchDescription: "通过商品名称或描述搜索。",
    searchPlaceholder: "例如：黑色 T 恤...",
    searchButton: "搜索",
    searchEmpty: "请输入搜索内容。",
    messagesTitle: "与 LUNEX 聊天",
    messagesDescription: "告诉我您需要什么。",
    messagePlaceholder: "输入消息...",
    send: "发送",
    assistantWelcome:
      "您好！👋 我是 LUNEX 购物助手。您可以和我聊天、询问商店信息或获取商品推荐。",
    noResults: "没有找到合适的商品，请尝试其他关键词。",
    resultsFound: "为您找到了一些商品！✨",
    match: "匹配度",
    viewProduct: "查看商品",
    helpTitle: "我能如何帮助您？",
    helpDescription: "助手使用说明。",
    helpItems: [
      { question: "如何搜索？", answer: "打开搜索并输入商品名称。" },
      { question: "如何聊天？", answer: "打开消息并输入您的问题。" },
      { question: "可以加入购物车吗？", answer: "可以，使用加入购物车按钮。" },
      { question: "如何选择类别？", answer: "在首页选择一个类别。" },
    ],
    online: "在线",
    close: "关闭",
    poweredBy: "由 LUNEX 提供支持",
    allCategories: "所有类别",
  },

  ja: {
    title: "LUNEX スマートアシスタント",
    subtitle: "あなたのショッピングパートナー",
    home: "ホーム",
    search: "検索",
    messages: "メッセージ",
    help: "ヘルプ",
    welcome: "LUNEXへようこそ！",
    homeDescription:
      "ショッピングアシスタントです。お探しの商品を教えてください。",
    exploreCategories: "カテゴリーを見る",
    popularProducts: "商品を探す",
    searchTitle: "商品を検索",
    searchDescription: "商品名や説明で検索できます。",
    searchPlaceholder: "例：黒いTシャツ...",
    searchButton: "検索",
    searchEmpty: "検索する内容を入力してください。",
    messagesTitle: "LUNEXとチャット",
    messagesDescription: "ご希望の商品を教えてください。",
    messagePlaceholder: "メッセージを入力...",
    send: "送信",
    assistantWelcome:
      "こんにちは！👋 LUNEXショッピングアシスタントです。お話ししたり、ショップについて質問したり、商品をおすすめしてもらうことができます。",
    noResults: "商品が見つかりませんでした。別のキーワードをお試しください。",
    resultsFound: "おすすめの商品はこちらです！✨",
    match: "一致度",
    viewProduct: "商品を見る",
    helpTitle: "どのようにお手伝いできますか？",
    helpDescription: "アシスタントの使い方。",
    helpItems: [
      {
        question: "検索方法は？",
        answer: "検索を開いて商品名を入力してください。",
      },
      {
        question: "チャット方法は？",
        answer: "メッセージを開いて質問を入力してください。",
      },
      {
        question: "カートに追加できますか？",
        answer: "はい、カートに追加ボタンを使用してください。",
      },
      {
        question: "カテゴリーの選択方法は？",
        answer: "ホームからカテゴリーを選択してください。",
      },
    ],
    online: "オンライン",
    close: "閉じる",
    poweredBy: "Powered by LUNEX",
    allCategories: "すべてのカテゴリー",
  },

  pt: {
    title: "Assistente Inteligente LUNEX",
    subtitle: "Seu assistente de compras",
    home: "Início",
    search: "Buscar",
    messages: "Mensagens",
    help: "Ajuda",
    welcome: "Bem-vindo à LUNEX! 👋",
    homeDescription:
      "Sou seu assistente de compras. Conte o que você está procurando.",
    exploreCategories: "Explorar categorias",
    popularProducts: "Comece a explorar",
    searchTitle: "Encontre seu produto",
    searchDescription: "Pesquise pelo nome ou descrição do produto.",
    searchPlaceholder: "Exemplo: camiseta preta...",
    searchButton: "Buscar",
    searchEmpty: "Digite algo para pesquisar.",
    messagesTitle: "Converse com LUNEX",
    messagesDescription: "Conte o que você precisa.",
    messagePlaceholder: "Escreva sua mensagem...",
    send: "Enviar",
    assistantWelcome:
      "Olá! 👋 Sou o assistente de compras da LUNEX. Você pode conversar comigo, perguntar sobre a loja ou pedir recomendações de produtos.",
    noResults: "Não encontrei produtos adequados. Tente outras palavras.",
    resultsFound: "Aqui estão alguns produtos para você! ✨",
    match: "Compatibilidade",
    viewProduct: "Ver produto",
    helpTitle: "Como posso ajudar?",
    helpDescription: "Informações sobre como usar o assistente.",
    helpItems: [
      {
        question: "Como pesquisar?",
        answer: "Abra Buscar e digite o nome do produto.",
      },
      {
        question: "Como conversar?",
        answer: "Abra Mensagens e escreva sua pergunta.",
      },
      {
        question: "Posso adicionar ao carrinho?",
        answer: "Sim, use o botão Adicionar ao carrinho.",
      },
      {
        question: "Como escolher uma categoria?",
        answer: "Escolha uma categoria na página inicial.",
      },
    ],
    online: "Online",
    close: "Fechar",
    poweredBy: "Desenvolvido por LUNEX",
    allCategories: "Todas as categorias",
  },
};

const chatLanguageData: Record<LanguageCode, ChatLanguageData> = {
  ar: {
    intents: {
      greeting: [
        "اهلا",
        "اهلا بيك",
        "اهلين",
        "مرحبا",
        "السلام عليكم",
        "صباح الخير",
        "مساء الخير",
        "هاي",
        "هلا",
        "يا هلا",
      ],
      thanks: [
        "شكرا",
        "شكرا جدا",
        "شكرا ليك",
        "تسلم",
        "متشكر",
        "متشكرة",
        "ميرسي",
        "ربنا يخليك",
        "كتر خيرك",
      ],
      howAreYou: [
        "عامل ايه",
        "اخبارك ايه",
        "ازيك",
        "كيف حالك",
        "انت كويس",
        "الدنيا معاك ايه",
      ],
      identity: [
        "انت مين",
        "اسمك ايه",
        "عرفني بنفسك",
        "من انت",
        "ايه وظيفتك",
        "انت روبوت",
      ],
      capabilities: [
        "بتعمل ايه",
        "تقدر تعمل ايه",
        "ممكن تساعدني في ايه",
        "ايه امكانياتك",
        "ازاي تقدر تساعدني",
      ],
      goodbye: [
        "مع السلامه",
        "باي",
        "اشوفك بعدين",
        "الي اللقاء",
        "تصبح علي خير",
        "في امان الله",
      ],
      help: [
        "ساعدني",
        "محتاج مساعده",
        "ممكن مساعده",
        "مش عارف استخدمك",
        "ازاي استخدمك",
        "ممكن تشرحلي",
        "مش فاهم",
      ],
      store: [
        "ايه هو lunex",
        "عرفني بالمتجر",
        "معلومات عن المتجر",
        "المتجر ده بيبيع ايه",
        "احكيلي عن المتجر",
      ],
    },
    replies: {
      greeting: [
        "أهلاً وسهلاً بيك في LUNEX! 👋 سعيد بوجودك معايا. تحب نتكلم شوية ولا أساعدك تلاقي منتج معين؟",
        "يا أهلاً! 😊 نورت LUNEX. أقدر أساعدك في إيه؟",
      ],
      thanks: [
        "العفو! ❤️ ده واجبي. أنا موجود لو احتجت أي مساعدة تانية.",
        "تحت أمرك في أي وقت! 😊 سعيد إني قدرت أساعدك.",
      ],
      howAreYou: [
        "أنا بخير وجاهز أساعدك! 😄 إنت أخبارك إيه؟",
        "تمام! أنا موجود علشان أخلي تجربة تسوقك أسهل.",
      ],
      identity: [
        "أنا مساعد LUNEX للتسوق الذكي! ✨ دوري أساعدك تكتشف المنتجات وتبحث عن اللي محتاجه.",
      ],
      capabilities: [
        "أقدر أساعدك في البحث عن المنتجات، استكشاف الأقسام، واقتراح اختيارات مناسبة ليك.",
      ],
      goodbye: [
        "مع السلامة! 👋 سعدت بالكلام معاك، ومستنيك في LUNEX في أي وقت.",
        "أشوفك على خير! ❤️ يومك جميل.",
      ],
      help: [
        "طبعاً! 😊 تقدر تسألني عن المنتجات أو المتجر أو طريقة استخدامه. إيه اللي محتاج مساعدة فيه؟",
      ],
      store: [
        "LUNEX متجر إلكتروني للتسوق واكتشاف المنتجات. تقدر تتصفح الأقسام وتشوف تفاصيل المنتجات وتضيفها للسلة. 🛍️",
      ],
      fallback: [
        "مش متأكد إني فهمت قصدك تماماً. 😊 ممكن توضح لي أكتر؟",
        "أنا معاك! هل عندك سؤال عن المتجر، ولا بتدور على منتج معين؟",
      ],
    },
  },

  en: {
    intents: {
      greeting: ["hello", "hi", "hey", "good morning", "good evening", "howdy"],
      thanks: [
        "thanks",
        "thank you",
        "thank you so much",
        "many thanks",
        "appreciate it",
        "thx",
      ],
      howAreYou: [
        "how are you",
        "how are you doing",
        "are you okay",
        "how is it going",
      ],
      identity: [
        "who are you",
        "what is your name",
        "introduce yourself",
        "are you a robot",
      ],
      capabilities: [
        "what can you do",
        "how can you help me",
        "what are your features",
      ],
      goodbye: ["goodbye", "bye", "see you", "see you later", "take care"],
      help: ["help me", "i need help", "can you help me", "how do i use you"],
      store: [
        "what is lunex",
        "tell me about the store",
        "what do you sell",
        "about the store",
      ],
    },
    replies: {
      greeting: [
        "Hello and welcome to LUNEX! 👋 How can I help you today?",
        "Hey there! 😊 Great to have you here.",
      ],
      thanks: [
        "You're very welcome! ❤️ Happy to help anytime.",
        "My pleasure! Let me know if you need anything else.",
      ],
      howAreYou: [
        "I'm doing great and ready to help! 😄 How are you?",
        "Doing well! What can I help you with?",
      ],
      identity: [
        "I'm the LUNEX Smart Shopping Assistant! I can help you explore products and search the store.",
      ],
      capabilities: [
        "I can help you search for products, explore categories, and find suitable recommendations.",
      ],
      goodbye: [
        "Goodbye! 👋 Come back anytime!",
        "See you soon! Have a wonderful day.",
      ],
      help: [
        "Of course! You can ask about products, the store, or how to use it. What do you need help with?",
      ],
      store: [
        "LUNEX is an online shopping store where you can explore categories, view products, and add items to your cart.",
      ],
      fallback: [
        "I'm not quite sure I understood. Could you explain that another way?",
        "Are you asking about the store, or looking for a specific product?",
      ],
    },
  },

  fr: {
    intents: {
      greeting: ["bonjour", "salut", "bonsoir", "coucou"],
      thanks: ["merci", "merci beaucoup", "je vous remercie"],
      howAreYou: ["comment allez vous", "comment ca va", "tu vas bien"],
      identity: ["qui es tu", "comment tu t appelles", "quel est ton nom"],
      capabilities: ["que peux tu faire", "comment peux tu m aider"],
      goodbye: ["au revoir", "a bientot", "bonne nuit"],
      help: ["aide moi", "j ai besoin d aide", "comment utiliser"],
      store: ["qu est ce que lunex", "que vendez vous", "parle moi du magasin"],
    },
    replies: {
      greeting: [
        "Bonjour et bienvenue chez LUNEX ! 👋 Comment puis-je vous aider ?",
        "Salut ! Ravi de vous accueillir chez LUNEX.",
      ],
      thanks: [
        "Avec plaisir ! ❤️ Je suis toujours là pour vous aider.",
        "Je vous en prie !",
      ],
      howAreYou: [
        "Je vais très bien, merci ! Et vous ?",
        "Tout va bien ! Comment puis-je vous aider ?",
      ],
      identity: [
        "Je suis l'assistant shopping de LUNEX. Je peux vous aider à découvrir et rechercher des produits.",
      ],
      capabilities: [
        "Je peux rechercher des produits, explorer les catégories et proposer des articles adaptés.",
      ],
      goodbye: ["Au revoir ! 👋 À bientôt chez LUNEX.", "À très bientôt !"],
      help: [
        "Bien sûr ! Vous pouvez me poser des questions sur les produits, les catégories ou la boutique.",
      ],
      store: [
        "LUNEX est une boutique en ligne où vous pouvez découvrir des produits et les ajouter à votre panier.",
      ],
      fallback: [
        "Je ne suis pas sûr d'avoir compris. Pouvez-vous préciser votre demande ?",
      ],
    },
  },

  es: {
    intents: {
      greeting: ["hola", "buenos dias", "buenas tardes", "buenas noches"],
      thanks: ["gracias", "muchas gracias", "te lo agradezco"],
      howAreYou: ["como estas", "como te va", "estas bien"],
      identity: ["quien eres", "como te llamas", "cual es tu nombre"],
      capabilities: ["que puedes hacer", "como puedes ayudarme"],
      goodbye: ["adios", "hasta luego", "nos vemos"],
      help: ["ayudame", "necesito ayuda", "como te uso"],
      store: ["que es lunex", "que venden", "hablame de la tienda"],
    },
    replies: {
      greeting: [
        "¡Hola y bienvenido a LUNEX! 👋 ¿Cómo puedo ayudarte hoy?",
        "¡Qué bueno tenerte aquí! 😊",
      ],
      thanks: [
        "¡De nada! ❤️ Estoy aquí para ayudarte cuando quieras.",
        "¡Un placer ayudarte!",
      ],
      howAreYou: [
        "¡Estoy muy bien, gracias! ¿Y tú?",
        "¡Todo bien! ¿En qué puedo ayudarte?",
      ],
      identity: [
        "Soy el asistente de compras de LUNEX. Puedo ayudarte a encontrar productos.",
      ],
      capabilities: [
        "Puedo buscar productos, explorar categorías y recomendar artículos.",
      ],
      goodbye: [
        "¡Hasta pronto! 👋 Gracias por visitar LUNEX.",
        "¡Adiós! Que tengas un excelente día.",
      ],
      help: [
        "¡Claro! Puedes preguntarme sobre productos, categorías o cómo usar la tienda.",
      ],
      store: [
        "LUNEX es una tienda online donde puedes explorar productos y añadirlos a tu carrito.",
      ],
      fallback: [
        "No estoy seguro de haber entendido. ¿Puedes explicarlo de otra manera?",
      ],
    },
  },

  de: {
    intents: {
      greeting: ["hallo", "guten morgen", "guten tag", "guten abend", "hi"],
      thanks: ["danke", "vielen dank", "danke schon"],
      howAreYou: ["wie geht es dir", "wie gehts", "geht es dir gut"],
      identity: ["wer bist du", "wie heisst du", "wie ist dein name"],
      capabilities: ["was kannst du", "wie kannst du mir helfen"],
      goodbye: ["tschuss", "auf wiedersehen", "bis spater", "gute nacht"],
      help: ["hilf mir", "ich brauche hilfe", "wie benutze ich dich"],
      store: ["was ist lunex", "was verkauft ihr", "uber den shop"],
    },
    replies: {
      greeting: [
        "Hallo und willkommen bei LUNEX! 👋 Wie kann ich dir helfen?",
        "Schön, dass du da bist! 😊",
      ],
      thanks: [
        "Sehr gerne! ❤️ Ich helfe dir jederzeit.",
        "Gern geschehen!",
      ],
      howAreYou: [
        "Mir geht es gut, danke! Und dir?",
        "Alles bestens! Wie kann ich dir helfen?",
      ],
      identity: [
        "Ich bin der intelligente Einkaufsassistent von LUNEX. Ich helfe dir, Produkte zu finden.",
      ],
      capabilities: [
        "Ich kann Produkte suchen, Kategorien anzeigen und passende Empfehlungen geben.",
      ],
      goodbye: [
        "Auf Wiedersehen! 👋 Bis bald bei LUNEX.",
        "Tschüss! Hab einen schönen Tag.",
      ],
      help: [
        "Natürlich! Du kannst mich zu Produkten, Kategorien und dem Shop fragen.",
      ],
      store: [
        "LUNEX ist ein Online-Shop, in dem du Produkte entdecken und deinem Warenkorb hinzufügen kannst.",
      ],
      fallback: [
        "Ich bin mir nicht sicher, ob ich dich richtig verstanden habe. Kannst du das genauer erklären?",
      ],
    },
  },

  tr: {
    intents: {
      greeting: ["merhaba", "selam", "gunaydin", "iyi aksamlar"],
      thanks: ["tesekkurler", "tesekkur ederim", "sag ol"],
      howAreYou: ["nasilsin", "naber", "iyi misin"],
      identity: ["sen kimsin", "adin ne", "kendini tanit"],
      capabilities: ["ne yapabilirsin", "bana nasil yardim edebilirsin"],
      goodbye: ["hosca kal", "gorusuruz", "bay bay"],
      help: ["yardim et", "yardima ihtiyacim var", "seni nasil kullanirim"],
      store: ["lunex nedir", "ne satiyorsunuz", "magaza hakkinda"],
    },
    replies: {
      greeting: [
        "Merhaba, LUNEX'e hoş geldiniz! 👋 Size nasıl yardımcı olabilirim?",
        "Burada olmanıza sevindim! 😊",
      ],
      thanks: [
        "Rica ederim! ❤️ Her zaman yardımcı olmaktan mutluluk duyarım.",
        "Ne demek!",
      ],
      howAreYou: [
        "İyiyim, teşekkür ederim! Siz nasılsınız?",
        "Her şey yolunda! Size nasıl yardımcı olabilirim?",
      ],
      identity: [
        "Ben LUNEX akıllı alışveriş asistanıyım. Ürünleri bulmanıza yardımcı olabilirim.",
      ],
      capabilities: [
        "Ürün arayabilir, kategorileri keşfedebilir ve öneriler sunabilirim.",
      ],
      goodbye: [
        "Hoşça kalın! 👋 LUNEX'te tekrar görüşmek üzere.",
        "Görüşürüz! İyi günler.",
      ],
      help: [
        "Elbette! Ürünler, kategoriler ve mağaza hakkında bana soru sorabilirsiniz.",
      ],
      store: [
        "LUNEX, ürünleri keşfedebileceğiniz ve alışveriş sepetinize ekleyebileceğiniz çevrimiçi bir mağazadır.",
      ],
      fallback: ["Tam olarak anlayamadım. Biraz daha açıklar mısınız?"],
    },
  },

  zh: {
    intents: {
      greeting: ["你好", "您好", "早上好", "晚上好", "嗨"],
      thanks: ["谢谢", "非常感谢", "多谢"],
      howAreYou: ["你好吗", "最近怎么样", "你还好吗"],
      identity: ["你是谁", "你叫什么名字", "介绍一下你自己"],
      capabilities: ["你能做什么", "你可以帮我什么"],
      goodbye: ["再见", "拜拜", "回头见"],
      help: ["帮帮我", "我需要帮助", "怎么使用你"],
      store: ["lunex是什么", "你们卖什么", "介绍一下商店"],
    },
    replies: {
      greeting: [
        "你好！欢迎来到 LUNEX！👋 今天我能为您做些什么？",
        "很高兴见到您！😊",
      ],
      thanks: [
        "不客气！❤️ 很高兴能帮助您。",
        "不用谢，随时欢迎您！",
      ],
      howAreYou: [
        "我很好，谢谢！您最近怎么样？",
        "一切都很好！今天需要什么帮助？",
      ],
      identity: [
        "我是 LUNEX 智能购物助手，可以帮助您查找商品和探索分类。",
      ],
      capabilities: [
        "我可以搜索商品、浏览类别，并根据您的需求推荐商品。",
      ],
      goodbye: ["再见！👋 欢迎随时回来。", "祝您今天愉快！"],
      help: ["当然可以！您可以询问商品、类别或购物方式。"],
      store: [
        "LUNEX 是一家在线商店，您可以浏览商品并将喜欢的商品加入购物车。",
      ],
      fallback: ["抱歉，我不太明白您的意思。可以再解释一下吗？"],
    },
  },

  ja: {
    intents: {
      greeting: ["こんにちは", "おはよう", "こんばんは", "やあ"],
      thanks: ["ありがとう", "ありがとうございます", "どうも"],
      howAreYou: ["元気ですか", "調子はどう"],
      identity: ["あなたは誰", "名前は何", "自己紹介して"],
      capabilities: ["何ができますか", "何を手伝えますか"],
      goodbye: ["さようなら", "またね", "おやすみ"],
      help: ["助けて", "手伝ってください", "使い方を教えて"],
      store: ["lunexとは", "何を販売していますか", "お店について"],
    },
    replies: {
      greeting: [
        "こんにちは！LUNEXへようこそ！👋 今日はどのようにお手伝いできますか？",
        "お会いできてうれしいです！😊",
      ],
      thanks: [
        "どういたしまして！❤️ いつでもお手伝いします。",
        "こちらこそ、ありがとうございます！",
      ],
      howAreYou: [
        "元気です！ありがとうございます。あなたはいかがですか？",
        "とても元気です！何かお手伝いしましょうか？",
      ],
      identity: [
        "私はLUNEXのショッピングアシスタントです。商品検索やカテゴリーの案内ができます。",
      ],
      capabilities: [
        "商品検索、カテゴリーの閲覧、おすすめ商品の紹介ができます。",
      ],
      goodbye: [
        "さようなら！👋 またLUNEXに来てくださいね。",
        "またお会いしましょう！",
      ],
      help: [
        "もちろんです！商品やカテゴリー、ショッピングについて質問してください。",
      ],
      store: [
        "LUNEXは商品を探したり、カートに追加したりできるオンラインショップです。",
      ],
      fallback: [
        "すみません、よく理解できませんでした。もう少し詳しく教えてください。",
      ],
    },
  },

  pt: {
    intents: {
      greeting: ["ola", "bom dia", "boa tarde", "boa noite", "oi"],
      thanks: ["obrigado", "obrigada", "muito obrigado", "valeu"],
      howAreYou: ["como voce esta", "tudo bem", "como vai"],
      identity: ["quem e voce", "qual e seu nome", "se apresente"],
      capabilities: ["o que voce pode fazer", "como pode me ajudar"],
      goodbye: ["tchau", "ate logo", "ate mais"],
      help: ["me ajude", "preciso de ajuda", "como usar voce"],
      store: ["o que e lunex", "o que voces vendem", "sobre a loja"],
    },
    replies: {
      greeting: [
        "Olá e bem-vindo à LUNEX! 👋 Como posso ajudar hoje?",
        "Que bom ter você aqui! 😊",
      ],
      thanks: [
        "De nada! ❤️ Estou sempre aqui para ajudar.",
        "Foi um prazer ajudar!",
      ],
      howAreYou: [
        "Estou muito bem, obrigado! E você?",
        "Tudo ótimo! Como posso ajudar?",
      ],
      identity: [
        "Sou o assistente de compras da LUNEX. Posso ajudar você a encontrar produtos.",
      ],
      capabilities: [
        "Posso pesquisar produtos, explorar categorias e sugerir itens adequados.",
      ],
      goodbye: [
        "Até logo! 👋 Volte sempre à LUNEX.",
        "Tchau! Tenha um ótimo dia.",
      ],
      help: [
        "Claro! Você pode perguntar sobre produtos, categorias e como comprar na loja.",
      ],
      store: [
        "A LUNEX é uma loja online onde você pode explorar produtos e adicioná-los ao carrinho.",
      ],
      fallback: [
        "Não tenho certeza se entendi. Pode explicar de outra maneira?",
      ],
    },
  },
};

const serviceIntentPhrases: Record<
  LanguageCode,
  Partial<Record<ServiceIntent, string[]>>
> = {
  ar: {
    shipping: [
      "الشحن",
      "التوصيل",
      "بتوصلوا",
      "توصيل الطلب",
      "تكلفة الشحن",
      "رسوم الشحن",
      "مدة التوصيل",
    ],
    payment: [
      "الدفع",
      "طرق الدفع",
      "ادفع ازاي",
      "الدفع عند الاستلام",
      "فيزا",
      "وسائل الدفع",
    ],
    returns: [
      "الاسترجاع",
      "الاستبدال",
      "ارجع المنتج",
      "ارجاع المنتج",
      "سياسة الاسترجاع",
    ],
    privacy: [
      "الخصوصيه",
      "بياناتي",
      "حماية البيانات",
      "امان البيانات",
    ],
    contact: [
      "اتواصل معاكم",
      "رقم التواصل",
      "خدمة العملاء",
      "اكلمكم",
      "التواصل مع المتجر",
    ],
    orderStatus: [
      "حالة الطلب",
      "طلبي فين",
      "فين طلبي",
      "تتبع الطلب",
      "تتبع الشحنه",
    ],
    availability: ["متوفر", "متاح عندكم", "هل موجود", "عندكم منه"],
    discount: ["خصم", "تخفيض", "كوبون", "كود خصم", "عروض"],
  },

  en: {
    shipping: [
      "shipping",
      "delivery",
      "shipping cost",
      "delivery time",
      "do you deliver",
    ],
    payment: [
      "payment methods",
      "how can i pay",
      "cash on delivery",
      "payment options",
    ],
    returns: [
      "return policy",
      "refund",
      "exchange",
      "return a product",
    ],
    privacy: ["privacy policy", "my data", "data protection", "is my data safe"],
    contact: [
      "contact you",
      "customer service",
      "contact details",
      "phone number",
      "how can i reach you",
    ],
    orderStatus: [
      "order status",
      "where is my order",
      "track my order",
      "track order",
    ],
    availability: ["is it available", "do you have it", "in stock", "available"],
    discount: ["discount", "coupon", "promo code", "offers", "sale"],
  },

  fr: {
    shipping: ["livraison", "frais de livraison", "delai de livraison"],
    payment: ["paiement", "moyens de paiement", "comment payer"],
    returns: ["retour", "remboursement", "echange"],
    privacy: ["confidentialite", "protection des donnees"],
    contact: ["contacter", "service client", "coordonnees"],
    orderStatus: ["suivi de commande", "ou est ma commande"],
    availability: ["disponible", "en stock"],
    discount: ["reduction", "code promo", "promotion"],
  },

  es: {
    shipping: ["envio", "entrega", "costo de envio", "tiempo de entrega"],
    payment: ["pago", "metodos de pago", "como puedo pagar"],
    returns: ["devolucion", "reembolso", "cambio"],
    privacy: ["privacidad", "proteccion de datos"],
    contact: ["contactar", "servicio al cliente", "telefono"],
    orderStatus: [
      "estado del pedido",
      "donde esta mi pedido",
      "seguimiento del pedido",
    ],
    availability: ["disponible", "hay existencias"],
    discount: ["descuento", "cupon", "oferta"],
  },

  de: {
    shipping: ["versand", "lieferung", "versandkosten", "lieferzeit"],
    payment: ["zahlung", "zahlungsmethoden", "wie kann ich bezahlen"],
    returns: ["ruckgabe", "ruckerstattung", "umtausch"],
    privacy: ["datenschutz", "privatsphare"],
    contact: ["kontakt", "kundenservice", "telefonnummer"],
    orderStatus: [
      "bestellstatus",
      "wo ist meine bestellung",
      "sendung verfolgen",
    ],
    availability: ["verfugbar", "auf lager"],
    discount: ["rabatt", "gutschein", "angebot"],
  },

  tr: {
    shipping: ["kargo", "teslimat", "kargo ucreti", "teslimat suresi"],
    payment: ["odeme", "odeme yontemleri", "nasil odeme yapabilirim"],
    returns: ["iade", "geri odeme", "degisim"],
    privacy: ["gizlilik", "veri guvenligi"],
    contact: ["iletisim", "musteri hizmetleri", "telefon"],
    orderStatus: ["siparis durumu", "siparisim nerede", "kargo takibi"],
    availability: ["mevcut mu", "stokta var mi"],
    discount: ["indirim", "kupon", "kampanya"],
  },

  zh: {
    shipping: ["运送", "配送", "运费", "送货时间"],
    payment: ["付款", "支付方式", "如何付款"],
    returns: ["退货", "退款", "换货"],
    privacy: ["隐私", "数据保护"],
    contact: ["联系客服", "联系方式", "客服电话"],
    orderStatus: ["订单状态", "我的订单在哪里", "追踪订单"],
    availability: ["有货吗", "有库存吗"],
    discount: ["折扣", "优惠券", "促销"],
  },

  ja: {
    shipping: ["配送", "送料", "配達時間"],
    payment: ["支払い", "支払い方法", "決済方法"],
    returns: ["返品", "返金", "交換"],
    privacy: ["プライバシー", "個人情報"],
    contact: ["お問い合わせ", "カスタマーサービス", "連絡先"],
    orderStatus: ["注文状況", "注文はどこ", "配送状況"],
    availability: ["在庫がありますか", "購入できますか"],
    discount: ["割引", "クーポン", "セール"],
  },

  pt: {
    shipping: ["entrega", "frete", "custo de envio", "prazo de entrega"],
    payment: ["pagamento", "formas de pagamento", "como posso pagar"],
    returns: ["devolucao", "reembolso", "troca"],
    privacy: ["privacidade", "protecao de dados"],
    contact: ["contato", "atendimento ao cliente", "telefone"],
    orderStatus: [
      "status do pedido",
      "onde esta meu pedido",
      "rastrear pedido",
    ],
    availability: ["disponivel", "tem em estoque"],
    discount: ["desconto", "cupom", "promocao"],
  },
};

const serviceReplies: Record<LanguageCode, Record<ServiceIntent, string>> = {
  ar: {
    shipping:
      "بالنسبة للشحن والتوصيل، راجع صفحة السياسات أو معلومات الشحن في المتجر لمعرفة التفاصيل المتاحة. مش هقدر أحدد مدة أو تكلفة غير مؤكدة.",
    payment:
      "تقدر تراجع صفحة الدفع أو إتمام الطلب لمعرفة طرق الدفع المتاحة حاليًا. مش هفترض طريقة دفع غير مؤكدة.",
    returns:
      "لمعرفة شروط الاستبدال والاسترجاع، راجع سياسة الإرجاع في المتجر أو تواصل مع خدمة العملاء.",
    privacy:
      "خصوصية بياناتك مهمة. راجع سياسة الخصوصية في المتجر لمعرفة كيفية التعامل مع بياناتك وحمايتها.",
    contact:
      "تقدر تستخدم صفحة التواصل أو معلومات خدمة العملاء الموجودة في المتجر للوصول إلى فريق LUNEX.",
    orderStatus:
      "لمعرفة حالة طلبك، راجع صفحة الطلبات أو تفاصيل الطلب في حسابك إن كانت متاحة. لا أستطيع الوصول إلى بيانات الطلبات من هنا.",
    availability:
      "أقدر أساعدك في البحث عن المنتج، لكن محتاج أعرف اسم المنتج أو نوعه الأول.",
    discount:
      "العروض وأكواد الخصم قد تتغير. راجع صفحة العروض أو تفاصيل المنتجات لمعرفة الخصومات المتاحة حاليًا.",
  },

  en: {
    shipping:
      "Please check the store's shipping information or policies for available delivery details. I don't want to guess delivery times or fees.",
    payment:
      "Check the checkout page for the payment methods currently available. I can't confirm a method that isn't listed there.",
    returns:
      "Please review the store's return policy or contact customer support for exchange and refund conditions.",
    privacy:
      "Your privacy matters. Please review the store's privacy policy to understand how your information is handled.",
    contact:
      "You can use the store's Contact page or its listed customer-support details to reach LUNEX.",
    orderStatus:
      "Please check your order details or account order page if available. I can't access order records from this chat.",
    availability:
      "I can help look for an item. What product or type of product are you asking about?",
    discount:
      "Offers and coupon codes can change. Check the store's offers page or product details for current discounts.",
  },

  fr: {
    shipping:
      "Consultez les informations de livraison de la boutique pour connaître les détails disponibles. Je ne veux pas inventer de délais ou de frais.",
    payment:
      "Consultez la page de paiement pour voir les moyens actuellement disponibles.",
    returns:
      "Consultez la politique de retour ou contactez le service client pour les conditions de remboursement et d'échange.",
    privacy:
      "Veuillez consulter la politique de confidentialité de la boutique pour savoir comment vos données sont utilisées.",
    contact:
      "Utilisez la page Contact ou les coordonnées du service client de LUNEX.",
    orderStatus:
      "Consultez les détails de votre commande dans votre compte si cette option est disponible. Je ne peux pas accéder aux commandes.",
    availability:
      "Je peux rechercher un article. De quel produit avez-vous besoin ?",
    discount:
      "Les offres peuvent changer. Consultez la page des promotions ou les détails des produits.",
  },

  es: {
    shipping:
      "Consulta la información de envíos de la tienda para conocer los detalles disponibles. No quiero inventar plazos ni tarifas.",
    payment:
      "Consulta la página de pago para ver los métodos disponibles actualmente.",
    returns:
      "Revisa la política de devoluciones o contacta con atención al cliente.",
    privacy:
      "Consulta la política de privacidad para saber cómo se gestionan tus datos.",
    contact:
      "Puedes utilizar la página de contacto o los datos de atención al cliente de LUNEX.",
    orderStatus:
      "Consulta los detalles de tu pedido en tu cuenta si está disponible. No puedo acceder a los pedidos.",
    availability:
      "Puedo ayudarte a buscar un artículo. ¿Qué producto estás buscando?",
    discount:
      "Las ofertas pueden cambiar. Consulta la página de promociones o los detalles del producto.",
  },

  de: {
    shipping:
      "Bitte prüfe die Versandinformationen des Shops. Ich möchte keine Lieferzeiten oder Gebühren erfinden.",
    payment:
      "Auf der Checkout-Seite findest du die aktuell verfügbaren Zahlungsmethoden.",
    returns:
      "Bitte lies die Rückgaberichtlinien oder kontaktiere den Kundenservice.",
    privacy:
      "Weitere Informationen zur Verarbeitung deiner Daten findest du in der Datenschutzerklärung.",
    contact:
      "Nutze bitte die Kontaktseite oder die angegebenen Kundendienstinformationen von LUNEX.",
    orderStatus:
      "Prüfe deine Bestelldetails in deinem Konto, sofern verfügbar. Ich kann nicht auf Bestellungen zugreifen.",
    availability:
      "Ich kann nach einem Artikel suchen. Welches Produkt suchst du?",
    discount:
      "Angebote können sich ändern. Prüfe die Angebotsseite oder die Produktdetails.",
  },

  tr: {
    shipping:
      "Kargo ve teslimat bilgileri için mağazanın kargo politikasını kontrol edin. Süre veya ücret tahmin etmek istemem.",
    payment:
      "Mevcut ödeme yöntemlerini görmek için ödeme sayfasını kontrol edin.",
    returns:
      "İade ve değişim koşulları için mağazanın iade politikasını inceleyin veya müşteri hizmetleriyle iletişime geçin.",
    privacy:
      "Verilerinizin nasıl kullanıldığını öğrenmek için mağazanın gizlilik politikasını inceleyin.",
    contact:
      "LUNEX ekibine ulaşmak için İletişim sayfasını veya müşteri hizmetleri bilgilerini kullanabilirsiniz.",
    orderStatus:
      "Varsa hesabınızdaki sipariş detaylarını kontrol edin. Sipariş kayıtlarına buradan erişemiyorum.",
    availability:
      "Bir ürünü aramanıza yardımcı olabilirim. Hangi ürünü arıyorsunuz?",
    discount:
      "Kampanyalar değişebilir. Güncel indirimler için kampanya sayfasını veya ürün detaylarını kontrol edin.",
  },

  zh: {
    shipping:
      "请查看商店的配送政策以了解可用的配送信息。我不会猜测配送时间或费用。",
    payment: "请在结账页面查看当前可用的付款方式。",
    returns:
      "请查看商店的退货政策，或联系客户服务了解退款和换货条件。",
    privacy: "请查看商店的隐私政策，了解您的信息如何被处理。",
    contact: "您可以通过 LUNEX 的联系页面或客户服务信息联系我们。",
    orderStatus:
      "如果可以，请在账户订单页面查看订单详情。我无法在此访问订单记录。",
    availability: "我可以帮您查找商品。请问您想找什么商品？",
    discount: "优惠活动可能会变化。请查看促销页面或商品详情。",
  },

  ja: {
    shipping:
      "配送の詳細については、ショップの配送ポリシーをご確認ください。送料や日数を推測することはできません。",
    payment:
      "現在利用できる支払い方法は、チェックアウト画面でご確認ください。",
    returns:
      "返品・交換の条件については、ショップの返品ポリシーをご確認ください。",
    privacy:
      "個人情報の取り扱いについては、ショップのプライバシーポリシーをご確認ください。",
    contact:
      "LUNEXの問い合わせページまたはカスタマーサービス情報をご利用ください。",
    orderStatus:
      "アカウントの注文履歴から注文状況をご確認ください。こちらから注文情報にはアクセスできません。",
    availability:
      "商品を検索できます。お探しの商品を教えてください。",
    discount:
      "セールやクーポンは変更される場合があります。ショップのキャンペーン情報をご確認ください。",
  },

  pt: {
    shipping:
      "Consulte as informações de envio da loja para conhecer os detalhes disponíveis. Não vou inventar prazos ou taxas.",
    payment:
      "Consulte a página de pagamento para verificar os métodos disponíveis atualmente.",
    returns:
      "Consulte a política de devolução ou entre em contato com o atendimento ao cliente.",
    privacy:
      "Consulte a política de privacidade para saber como seus dados são tratados.",
    contact:
      "Use a página de contato ou as informações de atendimento ao cliente da LUNEX.",
    orderStatus:
      "Consulte os detalhes do pedido na sua conta, se disponível. Não consigo acessar os pedidos por aqui.",
    availability:
      "Posso ajudar a procurar um item. Qual produto você está procurando?",
    discount:
      "As ofertas podem mudar. Consulte a página de promoções ou os detalhes do produto.",
  },
};

const shoppingContextWords: Record<LanguageCode, string[]> = {
  ar: [
    "عايز",
    "عاوزه",
    "عاوز",
    "محتاج",
    "محتاجه",
    "بدور",
    "ابحث",
    "دور",
    "رشحلي",
    "اقترح",
    "وريني",
    "هاتلي",
    "منتج",
    "منتجات",
    "سعر",
    "بكام",
    "اشتري",
    "اشتريلي",
    "تيشيرت",
    "قميص",
    "بنطلون",
    "حذاء",
    "جزمه",
    "شنطه",
    "فستان",
    "جاكيت",
    "ملابس",
    "ساعه",
    "نظاره",
    "هدوم",
    "لون",
    "متوفر",
    "متاح",
  ],
  en: [
    "looking for",
    "i want",
    "i need",
    "find me",
    "search for",
    "recommend",
    "suggest",
    "show me",
    "product",
    "products",
    "price",
    "buy",
    "shirt",
    "shoes",
    "pants",
    "dress",
    "jacket",
    "bag",
    "watch",
    "clothes",
    "color",
    "available",
    "in stock",
  ],
  fr: [
    "je cherche",
    "je veux",
    "je voudrais",
    "trouve moi",
    "recommande",
    "montre moi",
    "produit",
    "prix",
    "acheter",
    "chemise",
    "chaussures",
    "pantalon",
    "robe",
  ],
  es: [
    "busco",
    "quiero",
    "necesito",
    "encuentra",
    "recomienda",
    "muestrame",
    "producto",
    "precio",
    "comprar",
    "camisa",
    "zapatos",
    "pantalon",
    "vestido",
  ],
  de: [
    "ich suche",
    "ich mochte",
    "ich brauche",
    "finde",
    "empfiehl",
    "zeige mir",
    "produkt",
    "preis",
    "kaufen",
    "hemd",
    "schuhe",
    "hose",
    "kleid",
  ],
  tr: [
    "ariyorum",
    "istiyorum",
    "ihtiyacim var",
    "bul",
    "oner",
    "goster",
    "urun",
    "fiyat",
    "satin al",
    "gomlek",
    "ayakkabi",
    "pantolon",
  ],
  zh: [
    "我想要",
    "我需要",
    "帮我找",
    "搜索",
    "推荐",
    "给我看看",
    "商品",
    "价格",
    "购买",
    "衣服",
    "鞋子",
  ],
  ja: [
    "探しています",
    "欲しい",
    "必要です",
    "探して",
    "おすすめ",
    "見せて",
    "商品",
    "値段",
    "購入",
    "シャツ",
    "靴",
    "ズボン",
  ],
  pt: [
    "estou procurando",
    "eu quero",
    "preciso",
    "encontre",
    "recomende",
    "mostre",
    "produto",
    "preço",
    "comprar",
    "camisa",
    "sapatos",
    "calça",
    "vestido",
  ],
};

const productWords: Record<LanguageCode, string[]> = {
  ar: [
    "تيشيرت",
    "قميص",
    "بنطلون",
    "حذاء",
    "جزمه",
    "شنطه",
    "فستان",
    "جاكيت",
    "ملابس",
    "ساعه",
    "نظاره",
    "هدوم",
    "منتج",
    "منتجات",
  ],
  en: [
    "shirt",
    "t-shirt",
    "shoes",
    "shoe",
    "pants",
    "dress",
    "jacket",
    "bag",
    "watch",
    "clothes",
    "hoodie",
    "sneakers",
  ],
  fr: [
    "chemise",
    "chaussures",
    "pantalon",
    "robe",
    "veste",
    "sac",
    "montre",
  ],
  es: [
    "camisa",
    "zapatos",
    "pantalon",
    "vestido",
    "chaqueta",
    "bolso",
    "reloj",
  ],
  de: ["hemd", "schuhe", "hose", "kleid", "jacke", "tasche", "uhr"],
  tr: [
    "gomlek",
    "ayakkabi",
    "pantolon",
    "elbise",
    "ceket",
    "canta",
    "saat",
  ],
  zh: ["衣服", "鞋子", "衬衫", "裤子", "裙子", "包", "手表"],
  ja: ["シャツ", "靴", "ズボン", "服", "バッグ", "時計"],
  pt: [
    "camisa",
    "sapatos",
    "calça",
    "vestido",
    "jaqueta",
    "bolsa",
    "relógio",
  ],
};

const tabIcons: Record<Tab, string> = {
  home: "⌂",
  search: "⌕",
  messages: "▤",
  help: "?",
};

function normalizeChatText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/ـ/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[؟?!.,،؛:;'"“”()[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesPhrases(text: string, phrases: string[]) {
  if (!text) return false;

  return phrases.some((phrase) => {
    const normalizedPhrase = normalizeChatText(phrase);

    if (!normalizedPhrase) return false;

    const hasCJK =
      /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(
        normalizedPhrase
      );

    if (hasCJK) return text.includes(normalizedPhrase);

    return (` ${text} `).includes(` ${normalizedPhrase} `);
  });
}

function detectChatIntent(
  message: string,
  language: LanguageCode
): ChatIntent | null {
  const normalized = normalizeChatText(message);
  const data = chatLanguageData[language];

  const priority: ChatIntent[] = [
    "thanks",
    "goodbye",
    "howAreYou",
    "identity",
    "capabilities",
    "greeting",
    "store",
    "help",
  ];

  for (const intent of priority) {
    if (matchesPhrases(normalized, data.intents[intent] ?? [])) {
      return intent;
    }
  }

  const servicePriority: ServiceIntent[] = [
    "orderStatus",
    "shipping",
    "payment",
    "returns",
    "privacy",
    "contact",
    "discount",
    "availability",
  ];

  for (const intent of servicePriority) {
    if (
      matchesPhrases(
        normalized,
        serviceIntentPhrases[language][intent] ?? []
      )
    ) {
      return intent;
    }
  }

  return null;
}

function getChatReply(
  intent: ChatIntent,
  language: LanguageCode,
  messageCount: number
) {
  if (intent in serviceReplies[language]) {
    return serviceReplies[language][intent as ServiceIntent];
  }

  const replies =
    chatLanguageData[language].replies[intent] ??
    chatLanguageData[language].replies.fallback ??
    [""];

  if (replies.length === 0) return "";

  return replies[messageCount % replies.length];
}

export default function SmartShoppingAssistant() {
  const products = useAppSelector(selectProducts);
  const language = useAppSelector(selectLanguage);
  const { formatPrice } = usePriceFormatter();

  const t = uiTranslations[language];
  const isRTL = language === "ar";

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState<ChatProduct[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const [messageValue, setMessageValue] = useState("");

const [messages, setMessages] = useState<ChatMessage[]>([
  {
    id: 1,
    role: "assistant",
    text: t.assistantWelcome,
    isWelcome: true,
  },
]);

  function getCategoryName(slug: string) {
    const category = categories.find((item) => item.slug === slug);

    if (!category) return slug;

    const translation = getCategoryTranslation(slug, language);

    return typeof translation === "string"
      ? translation
      : translation.name;
  }

  function getCategoryRecommendations(categoryId: string): ChatProduct[] {
    return getSmartShoppingRecommendations(
      products,
      {
        categoryId,
        sortBy: "relevance",
      },
      4
    ).map(({ product, score }) => ({ product, score }));
  }

  function searchProducts(query: string) {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    const recommendations = getSmartShoppingRecommendations(
      products,
      {
        keywords: normalizedQuery,
        sortBy: "relevance",
      },
      6
    );

    setSearchResults(
      recommendations.map(({ product, score }) => ({ product, score }))
    );

    setHasSearched(true);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchProducts(searchValue);
  }

  function addMessage(
    role: ChatMessage["role"],
    text: string,
    messageProducts?: ChatProduct[]
  ) {
    setMessages((current) => [
      ...current,
      {
        id: Date.now() + Math.random(),
        role,
        text,
        products: messageProducts,
      },
    ]);
  }

  function containsProductReference(message: string) {
    const normalized = normalizeChatText(message);

    if (matchesPhrases(normalized, productWords[language])) {
      return true;
    }

    const categoryMatch = categories.some((category) => {
      const categoryName = normalizeChatText(
        getCategoryName(category.slug)
      );

      return (
        categoryName.length > 2 &&
        normalized.includes(categoryName)
      );
    });

    if (categoryMatch) return true;

    return products.some((product) => {
      const productName = normalizeChatText(
        getProductTranslation(product, language).name
      );

      return (
        productName.length > 2 &&
        normalized.includes(productName)
      );
    });
  }

  function isShoppingRequest(message: string) {
    const normalized = normalizeChatText(message);

    if (matchesPhrases(normalized, shoppingContextWords[language])) {
      return true;
    }

    return containsProductReference(message);
  }

  function extractShoppingKeywords(message: string) {
    const normalized = normalizeChatText(message);

    const intentWords = [
      ...shoppingContextWords[language],
      ...Object.values(chatLanguageData[language].intents ?? {}).flat(),
      ...Object.values(serviceIntentPhrases[language] ?? {}).flat(),
    ]
      .map(normalizeChatText)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);

    let result = normalized;

    for (const phrase of intentWords) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const hasCJK =
        /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(phrase);

      if (hasCJK) {
        result = result.replaceAll(phrase, " ");
      } else {
        result = result.replace(
          new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, "g"),
          " "
        );
      }
    }

    const stopWords: Record<LanguageCode, string[]> = {
      ar: [
        "من",
        "في",
        "على",
        "عن",
        "الى",
        "الي",
        "ده",
        "دي",
        "دا",
        "عندكم",
        "لو",
        "سمحت",
        "ممكن",
        "عايز",
        "عاوزه",
        "عاوز",
        "محتاج",
        "محتاجه",
        "لي",
        "ليا",
        "انا",
        "هو",
        "هي",
        "اللي",
      ],
      en: [
        "the",
        "a",
        "an",
        "for",
        "to",
        "with",
        "please",
        "me",
        "you",
        "your",
        "i",
        "am",
        "is",
        "are",
        "do",
        "have",
        "can",
      ],
      fr: [
        "le",
        "la",
        "les",
        "un",
        "une",
        "des",
        "de",
        "du",
        "je",
        "veux",
        "pour",
        "avec",
      ],
      es: [
        "el",
        "la",
        "los",
        "las",
        "un",
        "una",
        "de",
        "para",
        "quiero",
        "por",
        "favor",
      ],
      de: [
        "der",
        "die",
        "das",
        "ein",
        "eine",
        "ich",
        "mochte",
        "fur",
        "mit",
        "bitte",
      ],
      tr: ["bir", "ve", "icin", "ben", "istiyorum", "lutfen"],
      zh: ["我想要", "我需要", "帮我找", "给我看看", "请问"],
      ja: ["探しています", "欲しいです", "お願いします"],
      pt: [
        "o",
        "a",
        "os",
        "as",
        "um",
        "uma",
        "de",
        "para",
        "por",
        "favor",
        "eu",
        "quero",
      ],
    };

    const stop = new Set(stopWords[language].map(normalizeChatText));

    const tokens = result
      .split(" ")
      .map((word) => word.trim())
      .filter((word) => word.length > 1 && !stop.has(word));

    const hasCJK =
      /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(normalized);

    return hasCJK ? message : tokens.join(" ") || message;
  }

  function handleMessageSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = messageValue.trim();

    if (!value) return;

    addMessage("user", value);
    setMessageValue("");

    const intent = detectChatIntent(value, language);
    const hasProduct = containsProductReference(value);
    const shoppingRequest = isShoppingRequest(value);

    if (
      intent &&
      !(hasProduct && (intent === "availability" || intent === "discount"))
    ) {
      addMessage(
        "assistant",
        getChatReply(intent, language, messages.length)
      );
      return;
    }

    if (!shoppingRequest) {
      addMessage(
        "assistant",
        getChatReply("fallback", language, messages.length)
      );
      return;
    }

    if (
      !hasProduct &&
      !containsProductReference(value) &&
      !matchesPhrases(
        normalizeChatText(value),
        [
          ...productWords[language],
          ...categories.map((category) =>
            getCategoryName(category.slug)
          ),
        ]
      )
    ) {
      const clarification: Record<LanguageCode, string> = {
        ar: "أكيد! 😊 تحب تدور على إيه تحديدًا؟ اكتب نوع المنتج، مثل تيشيرت أو حذاء أو شنطة.",
        en: "Sure! 😊 What type of product are you looking for? For example, a shirt, shoes, or a bag.",
        fr: "Bien sûr ! 😊 Quel type de produit recherchez-vous ? Par exemple, une chemise, des chaussures ou un sac.",
        es: "¡Claro! 😊 ¿Qué tipo de producto buscas? Por ejemplo, una camisa, zapatos o un bolso.",
        de: "Gerne! 😊 Nach welcher Art von Produkt suchst du? Zum Beispiel ein Hemd, Schuhe oder eine Tasche.",
        tr: "Tabii! 😊 Hangi ürünü arıyorsunuz? Örneğin gömlek, ayakkabı veya çanta.",
        zh: "当然可以！😊 您想找哪种商品？例如衬衫、鞋子或包。",
        ja: "もちろんです！😊 どの商品をお探しですか？シャツ、靴、バッグなどを教えてください。",
        pt: "Claro! 😊 Que tipo de produto você procura? Por exemplo, uma camisa, sapatos ou uma bolsa.",
      };

      addMessage("assistant", clarification[language]);
      return;
    }

    const keywords = extractShoppingKeywords(value);

    const recommendations = getSmartShoppingRecommendations(
      products,
      {
        keywords: keywords || value,
        sortBy: "relevance",
      },
      4
    );

    const results = recommendations.map(({ product, score }) => ({
      product,
      score,
    }));

    if (results.length > 0) {
      addMessage("assistant", t.resultsFound, results);
    } else {
      addMessage("assistant", t.noResults);
    }
  }

  function handleCategoryClick(
    categoryId: string,
    categoryName: string
  ) {
    setActiveTab("messages");

    addMessage("user", categoryName);

    const results = getCategoryRecommendations(categoryId);

    addMessage(
      "assistant",
      results.length > 0 ? t.resultsFound : t.noResults,
      results
    );
  }

  function openTab(tab: Tab) {
    setActiveTab(tab);
  }

  function renderProductCard({ product, score }: ChatProduct) {
    const localizedProduct = getProductTranslation(product, language);
    const image = product.images[0];

    return (
      <article
        key={product.id}
        className={styles.recommendationCard}
      >
        <Link
          href={`/products/${product.slug}`}
          className={styles.recommendationImage}
        >
          {image && (
            <Image
              src={image.url}
              alt={image.alt || localizedProduct.name}
              fill
              sizes="100px"
            />
          )}

          <span className={styles.matchBadge}>
            {Math.min(Math.round(score), 100)}% {t.match}
          </span>
        </Link>

        <div className={styles.recommendationInfo}>
          <Link
            href={`/products/${product.slug}`}
            className={styles.productName}
          >
            {localizedProduct.name}
          </Link>

          <p className={styles.productPrice}>
            {formatPrice(product.price, "USD")}
          </p>

          <Link
            href={`/products/${product.slug}`}
            className={styles.viewProduct}
          >
            {t.viewProduct}
          </Link>

          <AddToCartButton product={product} />
        </div>
      </article>
    );
  }

  function renderProducts(items: ChatProduct[]) {
    return (
      <div className={styles.recommendations}>
        {items.map(renderProductCard)}
      </div>
    );
  }

  return (
    <div
      className={styles.assistantContainer}
      dir={isRTL ? "rtl" : "ltr"}
    >
      {isOpen && (
        <section
          className={styles.panel}
          role="dialog"
          aria-label={t.title}
        >
          <header className={styles.header}>
            <div className={styles.headerInfo}>
              <div className={styles.assistantAvatar}>
                <Image
                  src="/images/assistant-bot.webp"
                  alt="LUNEX AI Assistant"
                  width={48}
                  height={48}
                  priority
                  sizes="48px"
                />
              </div>

              <div className={styles.headerText}>
                <h3>{t.title}</h3>
                <p>{t.subtitle}</p>

                <span className={styles.onlineStatus}>
                  <span />
                  {t.online}
                </span>
              </div>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsOpen(false)}
              aria-label={t.close}
            >
              ×
            </button>
          </header>

          <main className={styles.tabContent}>
            {activeTab === "home" && (
              <div className={styles.homeContent}>
                <div className={styles.homeWelcome}>
                  <div className={styles.homeWelcomeIcon}>✦</div>
                  <h2>{t.welcome}</h2>
                  <p>{t.homeDescription}</p>

                  <button
                    type="button"
                    className={styles.homeAction}
                    onClick={() => setActiveTab("messages")}
                  >
                    {t.messages}
                    <span>←</span>
                  </button>
                </div>

                <div className={styles.homeSection}>
                  <h3>{t.exploreCategories}</h3>

                  <div className={styles.categoryGrid}>
                    {categories.map((category) => (
                      <button
                        type="button"
                        key={category.id}
                        className={styles.categoryCard}
                        onClick={() =>
                          handleCategoryClick(
                            category.id,
                            getCategoryName(category.slug)
                          )
                        }
                      >
                        <span className={styles.categoryIcon}>✦</span>
                        <span>{getCategoryName(category.slug)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.homeSection}>
                  <h3>{t.popularProducts}</h3>

                  {renderProducts(
                    getSmartShoppingRecommendations(
                      products,
                      { sortBy: "relevance" },
                      3
                    ).map(({ product, score }) => ({
                      product,
                      score,
                    }))
                  )}
                </div>
              </div>
            )}

            {activeTab === "search" && (
              <div className={styles.searchContent}>
                <div className={styles.sectionHeading}>
                  <h2>{t.searchTitle}</h2>
                  <p>{t.searchDescription}</p>
                </div>

                <form
                  className={styles.searchForm}
                  onSubmit={handleSearchSubmit}
                >
                  <input
                    type="search"
                    value={searchValue}
                    onChange={(event) =>
                      setSearchValue(event.target.value)
                    }
                    placeholder={t.searchPlaceholder}
                    className={styles.input}
                  />

                  <button
                    type="submit"
                    className={styles.sendButton}
                  >
                    {t.searchButton}
                  </button>
                </form>

                {hasSearched ? (
                  searchResults.length > 0 ? (
                    renderProducts(searchResults)
                  ) : (
                    <p className={styles.emptyMessage}>
                      {t.noResults}
                    </p>
                  )
                ) : (
                  <p className={styles.emptyMessage}>
                    {t.searchEmpty}
                  </p>
                )}
              </div>
            )}

            {activeTab === "messages" && (
              <div className={styles.messagesTab}>
                <div className={styles.messagesHeading}>
                  <h2>{t.messagesTitle}</h2>
                  <p>{t.messagesDescription}</p>
                </div>

                <div className={styles.messages}>
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`${styles.message} ${
                        message.role === "user"
                          ? styles.userMessage
                          : styles.assistantMessage
                      }`}
                    >
                      {message.role === "assistant" && (
                        <span className={styles.messageAvatar}>
                          ✦
                        </span>
                      )}

                      <div className={styles.messageContent}>
                        <p
  className={styles.messageText}
  dir={isRTL ? "rtl" : "ltr"}
  style={{
    textAlign: isRTL ? "right" : "left",
    unicodeBidi: "plaintext",
  }}
>
  {message.isWelcome ? t.assistantWelcome : message.text}
</p>

                        {message.products &&
                          message.products.length > 0 &&
                          renderProducts(message.products)}
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  className={styles.messageForm}
                  onSubmit={handleMessageSubmit}
                >
                  <input
                    type="text"
                    value={messageValue}
                    onChange={(event) =>
                      setMessageValue(event.target.value)
                    }
                    placeholder={t.messagePlaceholder}
                    className={styles.input}
                  />

                  <button
                    type="submit"
                    className={styles.sendButton}
                    disabled={!messageValue.trim()}
                  >
                    {t.send}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "help" && (
              <div className={styles.helpContent}>
                <div className={styles.sectionHeading}>
                  <h2>{t.helpTitle}</h2>
                  <p>{t.helpDescription}</p>
                </div>

                <div className={styles.helpList}>
                  {t.helpItems.map((item, index) => (
                    <article
                      key={index}
                      className={styles.helpItem}
                    >
                      <h3>
                        <span>?</span>
                        {item.question}
                      </h3>
                      <p>{item.answer}</p>
                    </article>
                  ))}
                </div>

                <button
                  type="button"
                  className={styles.homeAction}
                  onClick={() => setActiveTab("messages")}
                >
                  {t.messages}
                  <span>←</span>
                </button>
              </div>
            )}
          </main>

          <nav className={styles.bottomNavigation}>
            {(["home", "search", "messages", "help"] as Tab[]).map(
              (tab) => {
                const labels: Record<Tab, string> = {
                  home: t.home,
                  search: t.search,
                  messages: t.messages,
                  help: t.help,
                };

                return (
                  <button
                    type="button"
                    key={tab}
                    className={`${styles.navItem} ${
                      activeTab === tab ? styles.activeNavItem : ""
                    }`}
                    onClick={() => openTab(tab)}
                    aria-current={
                      activeTab === tab ? "page" : undefined
                    }
                  >
                    <span className={styles.navIcon}>
                      {tabIcons[tab]}
                    </span>
                    <span className={styles.navLabel}>
                      {labels[tab]}
                    </span>
                  </button>
                );
              }
            )}
          </nav>

          <div className={styles.panelFooter}>
            <span>✦</span>
            {t.poweredBy}
          </div>
        </section>
      )}

      <button
        type="button"
        className={`${styles.toggleButton} ${
          isOpen ? styles.toggleButtonOpen : ""
        }`}
        onClick={() => setIsOpen((current) => !current)}
        aria-label={isOpen ? t.close : t.title}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <span className={styles.toggleIcon}>×</span>
        ) : (
          <Image
            src="/images/assistant-bot.webp"
            alt="Open LUNEX Assistant"
            width={80}
            height={80}
            priority
            sizes="80px"
            className={styles.toggleImage}
          />
        )}
      </button>
    </div>
  );
}
