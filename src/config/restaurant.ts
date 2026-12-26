import { BRANCH_LIST } from "@/config/branches";
import { SITE_MEDIA } from "@/config/media";
import type { BranchId } from "@/types/reservation";

/**
 * Centralized Restaurant & Menu Data — Pepenero Ristorante Italiano
 * ---------------------------------------------------------------------------
 * Official social profiles, email, menu links, and dishes synced from
 * https://linktr.ee/pepenero.eg and https://tybl.co/pepenero/menu.html?menu=general
 */

export const RESTAURANT_CONFIG = {
  name: "Pepenero",
  subtitle: "Ristorante Italiano",
  tagline:
    "Authentic Italian Craft in the Heart of Cairo — Homemade Pasta, Wood-Fired Pizza & The Signature Cheese Wheel",
  instagramHandle: "@pepeneroegypt",
  instagramUrl: "https://instagram.com/pepeneroegypt",
  facebookHandle: "PepeneroEgypt",
  facebookUrl: "https://www.facebook.com/PepeneroEgypt",
  email: "info@thefnbgroup.com",
  emailUrl: "mailto:info@thefnbgroup.com",
  linktreeUrl: "https://linktr.ee/pepenero.eg",
  fullMenuUrl: "https://tybl.co/pepenero/menu.html?menu=general",
  cheeseWheelMenuUrl:
    "https://drive.google.com/file/d/1fZPMXV68ZgWJa13IYcnj4wh7m-qa3ffn/view?usp=drive_link",
  fullMenuIsPlaceholder: false,
  menuTaxNote: "Please add 14% VAT · 12% service charge.",
} as const;

export interface ExperienceItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  note: string;
  image: string;
  imageAlt: string;
}

export const SIGNATURE_EXPERIENCES: ExperienceItem[] = [
  {
    id: "cheese-wheel",
    eyebrow: "Tableside Ritual",
    title: "The Cheese Wheel Experience",
    description:
      "Steaming handmade pasta and creamy porcini risotto tossed tableside inside a hollowed Parmigiano Reggiano wheel — our signature Pasta alla Ruota ritual.",
    note: "Every Monday & Wednesday",
    image: SITE_MEDIA.cheeseWheel,
    imageAlt:
      "Handmade Italian pasta finished in aged Parmigiano Reggiano with cracked black pepper",
  },
  {
    id: "weekend-salad-bar",
    eyebrow: "Every Weekend",
    title: "The Weekend Salad Bar",
    description:
      "An abundant Mediterranean Buffet di Insalate with marinated antipasti, sun-ripened tomatoes, aged balsamic reductions, crisp seasonal greens, and artisanal cheeses.",
    note: "Available on weekends only",
    image: SITE_MEDIA.saladBar,
    imageAlt:
      "Fresh Mediterranean seasonal salad with herbs and olive oil on dark stoneware",
  },
  {
    id: "wood-fired-craft",
    eyebrow: "Dal Forno & La Cucina",
    title: "Wood-Fired Craft & Family Recipes",
    description:
      "Slow-fermented artisanal dough topped with Italian buffalo mozzarella alongside timeless house classics — headlined by our signature Filetto Pepe Nero.",
    note: "Handcrafted daily from scratch",
    image: SITE_MEDIA.woodFiredPizza,
    imageAlt:
      "Blistered artisanal wood-fired Italian pizza resting on warm dark timber with rosemary",
  },
];

export type MenuCategoryId =
  | "cheese-wheel"
  | "antipasti"
  | "primi"
  | "secondi"
  | "pizza"
  | "dolce";

export interface MenuItem {
  name: string;
  italianSubtitle?: string;
  description: string;
  price?: number;
  tag?:
    | "Signature"
    | "Tableside"
    | "New"
    | "Vegan"
    | "Weekend Only"
    | "Seasonal";
}

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  italianHeading: string;
  lead: string;
  image: string;
  imageAlt: string;
  items: MenuItem[];
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "cheese-wheel",
    label: "Cheese Wheel",
    italianHeading: "Pasta alla Ruota",
    lead: "Our signature tableside Parmigiano Reggiano wheel service — served every Monday & Wednesday at both branches.",
    image: SITE_MEDIA.cheeseWheel,
    imageAlt: "Pasta finished tableside inside an aged Parmigiano Reggiano wheel",
    items: [
      {
        name: "Spaghetti Four Cheese",
        italianSubtitle: "Spaghetti ai quattro formaggi",
        description:
          "Classic spaghetti folded tableside into molten four-cheese cream inside the Parmigiano Reggiano wheel.",
        price: 440,
        tag: "Tableside",
      },
      {
        name: "Penne Mushroom & Chicken Cream",
        italianSubtitle: "Penne funghi e crema di pollo",
        description:
          "Tender chicken and sautéed mushrooms tossed in velvety cream and aged Parmigiano right at your table.",
        price: 420,
        tag: "Tableside",
      },
      {
        name: "Risotto Mushroom Porcini Cream",
        italianSubtitle: "Risotto alla crema di funghi porcini",
        description:
          "Slow-simmered Arborio rice infused with earthy porcini mushroom cream and freshly shaved Parmigiano.",
        price: 530,
        tag: "Signature",
      },
      {
        name: "Gnocchi Cheese & Pepper",
        italianSubtitle: "Gnocchi cacio e pepe",
        description:
          "Pillow-soft homemade potato gnocchi glazed with cracked black pepper and aged cheese inside the wheel.",
        price: 440,
        tag: "Tableside",
      },
    ],
  },
  {
    id: "antipasti",
    label: "Antipasti",
    italianHeading: "Starters & Salads",
    lead: "Fresh Mediterranean starters, imported buffalo mozzarella, and our beloved Weekend Salad Buffet.",
    image: SITE_MEDIA.menuAntipasti,
    imageAlt: "Curated Italian antipasti platter with olives, cheeses, and cured meats",
    items: [
      {
        name: "Buffet di Insalate",
        italianSubtitle: "Salad Buffet — Una Visita",
        description:
          "One-visit trip to our abundant Mediterranean antipasti and fresh seasonal salad bar.",
        price: 480,
        tag: "Weekend Only",
      },
      {
        name: "Parmigiana Fredda",
        italianSubtitle: "Melanzane e stracciatella",
        description:
          "Chilled roasted eggplant layered with bright tomato sauce and creamy Italian stracciatella.",
        price: 420,
        tag: "New",
      },
      {
        name: "Burrata e Pomodori",
        italianSubtitle: "Fresh Burrata",
        description:
          "Creamy artisan burrata served with ripe tomatoes, fresh basil, and extra-virgin olive oil.",
        price: 520,
        tag: "New",
      },
      {
        name: "Caprese",
        italianSubtitle: "Buffalo mozzarella & pesto",
        description:
          "Fresh tomato and Italian buffalo mozzarella finished with basil pesto and cold-pressed olive oil.",
        price: 460,
      },
      {
        name: "Carpaccio di Manzo",
        italianSubtitle: "Raw beef carpaccio",
        description:
          "Thinly sliced raw beef with wild rucola, shaved Parmesan, aged balsamic vinegar, and olive oil.",
        price: 630,
      },
      {
        name: "Arancini di Riso",
        italianSubtitle: "Fried rice balls",
        description:
          "Golden crisp risotto spheres served over classic Italian Pomodoro sauce.",
        price: 350,
      },
    ],
  },
  {
    id: "primi",
    label: "Primi Piatti",
    italianHeading: "Pasta & Risotto",
    lead: "Homemade egg pasta, stuffed cannelloni, and fragrant mushroom risotto crafted daily in our kitchen.",
    image: SITE_MEDIA.homemadePasta,
    imageAlt: "Fresh handmade Italian pasta tossed in rich sauce",
    items: [
      {
        name: "Lasagna Milanese",
        italianSubtitle: "Homemade baked lasagna",
        description:
          "Layers of homemade pasta with tomato sauce, mozzarella, velvety béchamel, minced beef, and Parmigiano.",
        price: 420,
        tag: "Signature",
      },
      {
        name: "Tagliatelle al Ragù",
        italianSubtitle: "Homemade tagliatelle",
        description:
          "Hand-cut golden tagliatelle ribbons topped with slow-simmered tomato sauce and minced beef.",
        price: 420,
      },
      {
        name: "Risotto ai Funghi e Tartufo",
        italianSubtitle: "Wild mushroom & truffle",
        description:
          "Creamy Italian risotto folded with woodland mushrooms and fragrant black truffle oil.",
        price: 530,
        tag: "Signature",
      },
      {
        name: "Spaghetoni al Pesto Siciliano",
        italianSubtitle: "Mascarpone & basil pesto",
        description:
          "Thick spaghetoni tossed in tomato sauce, creamy mascarpone, sweet basil, and Parmesan.",
        price: 490,
        tag: "New",
      },
      {
        name: "Gnocchi alla Sorrentina",
        italianSubtitle: "Baked homemade gnocchi",
        description:
          "Homemade potato gnocchi baked with rich tomato sauce, melted mozzarella, and Parmesan.",
        price: 390,
      },
      {
        name: "Rigatoni alla Carbonara",
        italianSubtitle: "Smoked turkey carbonara",
        description:
          "Rigatoni coated in silky egg, cream, Parmesan, and savory smoked turkey.",
        price: 420,
      },
    ],
  },
  {
    id: "secondi",
    label: "Secondi",
    italianHeading: "Dalla Cucina",
    lead: "Signature Filetto Pepe Nero, breaded Milanese veal, and mixed pasta-and-protein plates served with rosemary potatoes.",
    image: SITE_MEDIA.menuSecondi,
    imageAlt: "Refined Italian main course presentation",
    items: [
      {
        name: "Local Filetto Pepe Nero",
        italianSubtitle: "Signature beef fillet",
        description:
          "Local beef fillet with our signature cracked black pepper or porcini mushroom sauce and rosemary potatoes.",
        price: 1250,
        tag: "Signature",
      },
      {
        name: "Imported Filetto Pepe Nero",
        italianSubtitle: "Imported veal fillet",
        description:
          "Prime imported veal fillet with black pepper or porcini mushroom sauce and rosemary potatoes.",
        price: 1500,
        tag: "Signature",
      },
      {
        name: "Cotoletta Pepenero",
        italianSubtitle: "With stracciatella & rucola",
        description:
          "Crispy breaded veal topped with baby rucola, cherry tomatoes, creamy stracciatella, and balsamic glaze.",
        price: 820,
        tag: "New",
      },
      {
        name: "Cotoletta alla Milanese",
        italianSubtitle: "Classic breaded veal",
        description:
          "Golden pan-fried breaded veal served alongside roasted rosemary potatoes.",
        price: 750,
      },
      {
        name: "Scaloppine ai Porcini",
        italianSubtitle: "Chicken with porcini sauce",
        description:
          "Tender chicken scallops simmered in earthy porcini mushroom sauce with rosemary potatoes.",
        price: 530,
      },
      {
        name: "Filetto di Salmone con Risotto",
        italianSubtitle: "Mixed plate favorite",
        description:
          "Seared salmon fillet paired with fragrant tomato basil risotto.",
        price: 870,
      },
    ],
  },
  {
    id: "pizza",
    label: "Pizza",
    italianHeading: "Dal Forno a Legna",
    lead: "Artisanal pizza topped with authentic Italian buffalo mozzarella and baked to golden perfection.",
    image: SITE_MEDIA.menuPizza,
    imageAlt: "Artisanal Neapolitan pizza with fresh basil baked in a wood-fired oven",
    items: [
      {
        name: "Pizza Pepenero",
        italianSubtitle: "House signature",
        description:
          "Tomato sauce, Italian buffalo mozzarella, black olives, seasoned chicken, and cracked black pepper.",
        price: 530,
        tag: "Signature",
      },
      {
        name: "Pizza Bresaola e Stracciatella",
        italianSubtitle: "Bresaola & pistachio",
        description:
          "Tomato sauce, air-cured bresaola, fresh rucola, crushed pistachio, and creamy stracciatella.",
        price: 530,
        tag: "New",
      },
      {
        name: "Pizza Burrata",
        italianSubtitle: "Buffalo mozzarella & burrata",
        description:
          "Rich tomato sauce and Italian buffalo mozzarella crowned with a whole creamy burrata.",
        price: 550,
        tag: "Signature",
      },
      {
        name: "Pizza ai Funghi e Tartufo",
        italianSubtitle: "White truffle pizza",
        description:
          "White mushroom pizza finished with aromatic truffle oil, baby rucola, and shaved Parmesan.",
        price: 530,
      },
      {
        name: "Pizza Quattro Formaggi",
        italianSubtitle: "Four-cheese classic",
        description:
          "Tomato sauce, Italian buffalo mozzarella, Gorgonzola, Provolone, and aged Parmesan.",
        price: 500,
      },
      {
        name: "Pizza Margherita",
        italianSubtitle: "Classic Verace",
        description:
          "Simple, timeless Italian tomato sauce topped with fresh buffalo mozzarella.",
        price: 440,
      },
    ],
  },
  {
    id: "dolce",
    label: "Dolce",
    italianHeading: "Desserts",
    lead: "Classic Italian finales crafted daily — pair with our espresso or hazelnut cappuccino.",
    image: SITE_MEDIA.menuDolce,
    imageAlt: "Classic layered Italian tiramisu dusted with dark cocoa powder",
    items: [
      {
        name: "Panna Cotta",
        italianSubtitle: "Fresh mixed berries",
        description:
          "Silky vanilla cream pudding crowned with fresh seasonal mixed berries.",
        price: 240,
        tag: "Signature",
      },
      {
        name: "Salame al Cioccolato con Gelato",
        italianSubtitle: "Chocolate salami & ice cream",
        description:
          "Rich dark chocolate biscuit roll served chilled with a scoop of creamy gelato.",
        price: 280,
        tag: "Signature",
      },
      {
        name: "Tiramisu",
        italianSubtitle: "Seasonal mascarpone classic",
        description:
          "Espresso-soaked ladyfingers layered with airy mascarpone cream and cocoa.",
        price: 280,
        tag: "Seasonal",
      },
      {
        name: "Pizza Dolce",
        italianSubtitle: "Nutella dessert pizza",
        description:
          "Warm baked dough finished with generous Nutella and a dusting of powdered sugar.",
        price: 330,
      },
      {
        name: "Nutella Calzone",
        italianSubtitle: "Folded dessert calzone",
        description:
          "Crisp wood-fired Italian calzone generously stuffed with molten Nutella.",
        price: 480,
      },
    ],
  },
];

export type { BranchId };

export interface BranchInfo {
  id: BranchId;
  name: string;
  district: string;
  address: string;
  hours: string;
  phone: string;
  phoneHref: string;
  seating: string;
  note: string;
  atmosphere: string;
  mapsUrl: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
}

export const BRANCHES: BranchInfo[] = BRANCH_LIST.map((b) => ({
  id: b.id,
  name: b.name,
  district: b.district,
  address: b.address,
  hours: b.hoursLabel,
  phone: b.phone,
  phoneHref: b.phoneHref,
  seating: b.seatingSummary,
  note: b.parkingNote,
  atmosphere: b.atmosphere,
  mapsUrl: b.mapsUrl,
  image: b.image,
  imageAlt: b.imageAlt,
  ctaLabel: b.ctaLabel,
}));
