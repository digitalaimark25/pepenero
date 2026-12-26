import { BRANCH_LIST } from "@/config/branches";
import { SITE_MEDIA } from "@/config/media";
import type { BranchId } from "@/types/reservation";

/**
 * Centralized Restaurant & Menu Data — Pepenero Ristorante Italiano
 * ---------------------------------------------------------------------------
 * Update phone numbers, Google Maps links, full menu PDF URL, hours, or dish
 * descriptions here without touching page components.
 */

export const RESTAURANT_CONFIG = {
  name: "Pepenero",
  subtitle: "Ristorante Italiano",
  tagline:
    "Authentic Italian Craft in the Heart of Cairo — Homemade Pasta, Wood-Fired Pizza & The Signature Cheese Wheel",
  instagramHandle: "@pepenero.eg",
  instagramUrl: "https://instagram.com/pepenero.eg",
  /** Replace with your hosted PDF or digital menu URL when ready */
  fullMenuUrl: "#menu",
  fullMenuIsPlaceholder: true,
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
      "Steaming handmade pasta tossed tableside inside a hollowed 24-month aged Parmigiano Reggiano wheel, finished with cracked black pepper and golden olive oil.",
    note: "Served daily at both branches",
    image: SITE_MEDIA.cheeseWheel,
    imageAlt:
      "Handmade Italian pasta finished in aged Parmigiano Reggiano with cracked black pepper",
  },
  {
    id: "weekend-salad-bar",
    eyebrow: "Every Weekend",
    title: "The Weekend Salad Bar",
    description:
      "An abundant Mediterranean table of marinated antipasti, sun-ripened tomatoes, aged balsamic reductions, crisp seasonal greens, and artisanal cheeses.",
    note: "Friday & Saturday gatherings",
    image: SITE_MEDIA.saladBar,
    imageAlt:
      "Fresh Mediterranean seasonal salad with herbs and olive oil on dark stoneware",
  },
  {
    id: "wood-fired-craft",
    eyebrow: "Dal Forno & La Cucina",
    title: "Wood-Fired Craft & Family Recipes",
    description:
      "Slow-fermented 48-hour artisanal dough kissed by open flame alongside timeless house classics—headlined by our signature peppercorn Filetto Pepenero.",
    note: "Handcrafted daily from scratch",
    image: SITE_MEDIA.woodFiredPizza,
    imageAlt:
      "Blistered artisanal wood-fired Italian pizza resting on warm dark timber with rosemary",
  },
];

export type MenuCategoryId =
  | "antipasti"
  | "primi"
  | "secondi"
  | "pizza"
  | "dolce";

export interface MenuItem {
  name: string;
  italianSubtitle: string;
  description: string;
  tag?: "Signature" | "Tableside" | "Vegetarian" | "From the Oven";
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
    id: "antipasti",
    label: "Antipasti",
    italianHeading: "Per Iniziare",
    lead: "Bright Mediterranean starters designed to be shared slowly with warm rosemary focaccia.",
    image: SITE_MEDIA.menuAntipasti,
    imageAlt: "Curated Italian antipasti platter with olives, cheeses, and cured meats",
    items: [
      {
        name: "Arancini di Pepenero",
        italianSubtitle: "Crocchette di riso",
        description:
          "Crisp golden saffron risotto spheres stuffed with slow-braised ragù and molten mozzarella, over bright San Marzano tomato sauce.",
        tag: "Signature",
      },
      {
        name: "Parmigiana Fredda",
        italianSubtitle: "Con Stracciatella fresca",
        description:
          "Silky roasted eggplant layered with heirloom tomato passata, basil oil, aged Parmigiano, and chilled creamy Stracciatella.",
        tag: "Vegetarian",
      },
      {
        name: "Burrata & Pomodorini",
        italianSubtitle: "Puglia meets Cairo",
        description:
          "Whole artisan Burrata with roasted blistered cherry tomatoes, toasted pine nuts, fresh basil, and aged Modena balsamic glaze.",
        tag: "Vegetarian",
      },
      {
        name: "Bruschetta Trio",
        italianSubtitle: "Pane rustico alla brace",
        description:
          "Char-grilled sourdough topped with classic pomodoro & garlic, wild mushroom thyme, and whipped ricotta with lemon zest.",
      },
    ],
  },
  {
    id: "primi",
    label: "Primi Piatti",
    italianHeading: "Pasta & Risotto",
    lead: "Fresh egg pasta rolled in-house every morning and Arborio rice simmered to velvety perfection.",
    image: SITE_MEDIA.menuPrimi,
    imageAlt: "Fresh handmade pasta finished with grated Parmigiano Reggiano",
    items: [
      {
        name: "Cheese Wheel Tagliolini",
        italianSubtitle: "Nella forma di Parmigiano",
        description:
          "Our hallmark tableside ritual: delicate buttered egg ribbons folded inside a 24-month aged Parmigiano Reggiano wheel with black pepper.",
        tag: "Tableside",
      },
      {
        name: "Lasagna Milanese",
        italianSubtitle: "Al forno",
        description:
          "Tissue-thin sheets of homemade pasta baked with slow-simmered beef ragù, velvety béchamel, and a blistered Parmigiano crust.",
        tag: "Signature",
      },
      {
        name: "Tagliatelle al Ragù",
        italianSubtitle: "Ricetta di famiglia",
        description:
          "Hand-cut golden ribbons tossed in a six-hour braised veal and beef ragù, kissed with sweet basil and aged Grana.",
      },
      {
        name: "Truffle & Porcini Risotto",
        italianSubtitle: "Risotto ai funghi e tartufo",
        description:
          "Creamy Carnaroli rice infused with earthy porcini mushrooms, fragrant black truffle oil, fresh thyme, and aged Parmigiano.",
        tag: "Vegetarian",
      },
    ],
  },
  {
    id: "secondi",
    label: "Secondi",
    italianHeading: "Dalla Cucina",
    lead: "Comforting heritage plates and refined cuts inspired by Milan, Rome, and northern trattorias.",
    image: SITE_MEDIA.menuSecondi,
    imageAlt: "Velvety Italian risotto and main dish presentation",
    items: [
      {
        name: "Filetto Pepenero",
        italianSubtitle: "Il nostro classico",
        description:
          "Prime seared beef tenderloin finished in our signature cracked black-peppercorn cream reduction, served with roasted rosemary potatoes.",
        tag: "Signature",
      },
      {
        name: "Cotoletta Pepenero",
        italianSubtitle: "Tradizione milanese",
        description:
          "Tender milk-fed veal chop pounded thin, coated in herb-scented breadcrumbs, gently pan-fried in clarified butter with fresh lemon.",
        tag: "Signature",
      },
      {
        name: "Pollo alla Parmigiana",
        italianSubtitle: "Gratinato",
        description:
          "Crispy herb-crusted chicken supreme crowned with slow-cooked tomato passata, melted fior di latte, and fresh basil leaves.",
      },
      {
        name: "Branzino al Forno",
        italianSubtitle: "Mediterranean sea bass",
        description:
          "Line-caught sea bass roasted with Taggiasca olives, capers, sweet cherry tomatoes, lemon zest, and extra-virgin olive oil.",
      },
    ],
  },
  {
    id: "pizza",
    label: "Wood-Fired Pizza",
    italianHeading: "Dal Forno a Legna",
    lead: "48-hour cold-fermented dough hand-stretched and blistered over glowing embers.",
    image: SITE_MEDIA.menuPizza,
    imageAlt: "Artisanal Neapolitan pizza with fresh basil baked in a wood-fired oven",
    items: [
      {
        name: "Bresaola & Stracciatella",
        italianSubtitle: "Rossa o bianca",
        description:
          "Air-cured Italian Bresaola, chilled creamy Stracciatella, wild baby rocca, lemon-infused olive oil, and shaved Parmigiano.",
        tag: "Signature",
      },
      {
        name: "Margherita Verace",
        italianSubtitle: "San Marzano & Fior di Latte",
        description:
          "Crushed San Marzano DOP tomatoes, fresh fior di latte mozzarella, sweet Genovese basil, and cold-pressed Sicilian olive oil.",
        tag: "From the Oven",
      },
      {
        name: "Tartufo & Funghi",
        italianSubtitle: "Bianca",
        description:
          "Velvety mascarpone base topped with roasted woodland mushrooms, fior di latte, black truffle cream, and cracked pepper.",
        tag: "Vegetarian",
      },
      {
        name: "Diavola Artigianale",
        italianSubtitle: "Piccante",
        description:
          "Tomato passata, bubbling mozzarella, smoky spiced Italian beef salami, roasted chili oil, and fresh oregano.",
      },
    ],
  },
  {
    id: "dolce",
    label: "Dolce",
    italianHeading: "Per Finire",
    lead: "Sweet Roman finales crafted daily—paired effortlessly with an evening espresso.",
    image: SITE_MEDIA.menuDolce,
    imageAlt: "Classic layered Italian tiramisu dusted with dark cocoa powder",
    items: [
      {
        name: "Panna Cotta",
        italianSubtitle: "Alla vaniglia e frutti di bosco",
        description:
          "Silky Madagascar vanilla bean cream gently set and crowned with warm macerated wild berry compote and mint.",
        tag: "Signature",
      },
      {
        name: "Salame al Cioccolato",
        italianSubtitle: "Ricetta della nonna",
        description:
          "Decadent dark Italian chocolate ganache folded with crisp crushed biscuits and roasted hazelnuts, dusted in powdered sugar.",
        tag: "Signature",
      },
      {
        name: "Tiramisù Classico",
        italianSubtitle: "Espresso & Mascarpone",
        description:
          "Espresso-soaked savoiardi layered with whipped airy mascarpone cream and finished with bittersweet dark cocoa.",
      },
      {
        name: "Cannoli Siciliani",
        italianSubtitle: "Ricotta dolce",
        description:
          "Crisp fried pastry shells filled to order with sweet whipped ricotta, dark chocolate nibs, and crushed Sicilian pistachios.",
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
