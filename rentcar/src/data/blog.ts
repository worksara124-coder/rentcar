import type { Locale } from "@/i18n/config";

export type Block = { type: "p"; text: string } | { type: "h2"; text: string } | { type: "list"; items: string[] };

export type Post = {
  slug: string;
  date: string;
  minutes: number;
  image: string;
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
  body: Record<Locale, Block[]>;
};

export const posts: Post[] = [
  {
    slug: "escapades-en-voiture-depuis-marrakech",
    date: "2026-11-24",
    minutes: 4,
    image: "/fleet/hyundai-tucson-3.webp",
    title: {
      fr: "Cinq escapades en voiture au départ de Marrakech",
      en: "Five road trips from Marrakech",
    },
    excerpt: {
      fr: "Désert d'Agafay, vallée de l'Ourika, Imlil, Essaouira, Ouarzazate : des idées d'itinéraires pour une journée ou plus.",
      en: "Agafay desert, Ourika valley, Imlil, Essaouira, Ouarzazate: route ideas for a day or longer.",
    },
    body: {
      fr: [
        { type: "p", text: "Avec une voiture, Marrakech devient un point de départ. En une heure ou deux, le paysage change complètement : plateaux désertiques, vallées de l'Atlas ou côte atlantique. Voici cinq idées, avec des temps de trajet indicatifs qui varient selon la circulation et la saison." },
        { type: "h2", text: "1. Le désert d'Agafay (environ 45 min)" },
        { type: "p", text: "Au sud-ouest de la ville, ce désert de pierre offre de grands espaces et une vue sur l'Atlas. Idéal pour un coucher de soleil sans faire un long trajet." },
        { type: "h2", text: "2. La vallée de l'Ourika (environ 1 h)" },
        { type: "p", text: "La route longe la rivière et grimpe vers les premiers villages de l'Atlas. Prévoyez de bonnes chaussures si vous souhaitez marcher jusqu'aux cascades." },
        { type: "h2", text: "3. Imlil (environ 1 h 30)" },
        { type: "p", text: "Porte d'entrée du parc national du Toubkal, Imlil est apprécié des randonneurs. La route de montagne demande de la prudence dans les virages." },
        { type: "h2", text: "4. Essaouira (environ 3 h)" },
        { type: "p", text: "Sur la côte atlantique, la ville fortifiée et son port se prêtent à un séjour d'une nuit ou plus." },
        { type: "h2", text: "5. Ouarzazate (environ 4 h)" },
        { type: "p", text: "Par le col du Tizi n'Tichka, la route traverse le Haut Atlas jusqu'aux portes du désert. Le ksar d'Aït-Ben-Haddou, inscrit au patrimoine mondial de l'UNESCO, se trouve sur le chemin." },
        { type: "p", text: "Pour la montagne et les longs trajets, une catégorie SUV offre une position de conduite haute et de l'espace pour les bagages." },
      ],
      en: [
        { type: "p", text: "With a car, Marrakech becomes a starting point. In an hour or two the landscape changes completely: desert plateaus, Atlas valleys or the Atlantic coast. Here are five ideas, with indicative driving times that vary with traffic and season." },
        { type: "h2", text: "1. Agafay desert (about 45 min)" },
        { type: "p", text: "South-west of the city, this stone desert offers wide open spaces and views of the Atlas. Ideal for a sunset without a long drive." },
        { type: "h2", text: "2. Ourika valley (about 1 h)" },
        { type: "p", text: "The road follows the river and climbs towards the first Atlas villages. Bring good shoes if you plan to walk to the waterfalls." },
        { type: "h2", text: "3. Imlil (about 1 h 30)" },
        { type: "p", text: "Gateway to Toubkal National Park, Imlil is popular with hikers. The mountain road calls for care on the bends." },
        { type: "h2", text: "4. Essaouira (about 3 h)" },
        { type: "p", text: "On the Atlantic coast, the walled town and its harbour suit a stay of one night or more." },
        { type: "h2", text: "5. Ouarzazate (about 4 h)" },
        { type: "p", text: "Over the Tizi n'Tichka pass, the road crosses the High Atlas to the edge of the desert. The ksar of Ait Ben Haddou, a UNESCO World Heritage site, is on the way." },
        { type: "p", text: "For mountains and long drives, an SUV gives a high driving position and room for luggage." },
      ],
    },
  },
  {
    slug: "conduire-au-maroc-bons-reflexes",
    date: "2026-11-17",
    minutes: 3,
    image: "/sequence/v3/desktop/160.webp",
    title: {
      fr: "Conduire au Maroc : les bons réflexes",
      en: "Driving in Morocco: good habits",
    },
    excerpt: {
      fr: "Limitations de vitesse, autoroutes, routes de montagne : l'essentiel pour rouler sereinement.",
      en: "Speed limits, motorways, mountain roads: the essentials for a relaxed drive.",
    },
    body: {
      fr: [
        { type: "p", text: "Conduire au Maroc est une excellente façon de découvrir le pays. Quelques réflexes simples rendent le trajet plus agréable." },
        { type: "h2", text: "Les règles de base" },
        {
          type: "list",
          items: [
            "On roule à droite et la ceinture de sécurité est obligatoire.",
            "Les limitations générales sont de 60 km/h en agglomération, 100 km/h sur route et 120 km/h sur autoroute, sauf indication contraire.",
            "Les contrôles de vitesse sont fréquents : respectez la signalisation.",
          ],
        },
        { type: "h2", text: "Autoroutes et routes de montagne" },
        { type: "p", text: "Les autoroutes sont à péage. Sur les routes de l'Atlas, anticipez les virages, les dépassements de camions et la tombée de la nuit." },
        { type: "h2", text: "En ville" },
        { type: "p", text: "À Marrakech, la circulation est dense aux heures de pointe, avec de nombreux deux-roues. Gardez vos distances et privilégiez les parkings surveillés." },
        { type: "p", text: "Les documents nécessaires à la location vous sont précisés par l'agence lors de la confirmation." },
      ],
      en: [
        { type: "p", text: "Driving in Morocco is a great way to discover the country. A few simple habits make the trip more enjoyable." },
        { type: "h2", text: "The basics" },
        {
          type: "list",
          items: [
            "Traffic drives on the right and seat belts are compulsory.",
            "General limits are 60 km/h in towns, 100 km/h on roads and 120 km/h on motorways, unless signposted otherwise.",
            "Speed checks are frequent: follow the signs.",
          ],
        },
        { type: "h2", text: "Motorways and mountain roads" },
        { type: "p", text: "Motorways are tolled. On Atlas roads, anticipate bends, overtaking lorries and nightfall." },
        { type: "h2", text: "In town" },
        { type: "p", text: "In Marrakech, traffic is heavy at rush hour, with many scooters. Keep your distance and prefer guarded car parks." },
        { type: "p", text: "The agency tells you which documents are required for the rental when confirming." },
      ],
    },
  },
  {
    slug: "quelle-categorie-de-voiture-choisir",
    date: "2026-11-10",
    minutes: 3,
    image: "/fleet/mercedes-classe-c-1.webp",
    title: {
      fr: "Quelle catégorie de voiture choisir pour votre séjour ?",
      en: "Which car category suits your stay?",
    },
    excerpt: {
      fr: "Citadine, SUV ou premium : le bon choix dépend de votre itinéraire, de vos passagers et de vos bagages.",
      en: "City car, SUV or premium: the right choice depends on your route, passengers and luggage.",
    },
    body: {
      fr: [
        { type: "p", text: "Le bon véhicule dépend surtout de trois éléments : où vous allez, avec qui et avec combien de bagages." },
        { type: "h2", text: "Citadine : pour la ville" },
        { type: "p", text: "Compacte et facile à garer, elle convient aux séjours à Marrakech et aux petits trajets." },
        { type: "h2", text: "SUV : pour la route et la montagne" },
        { type: "p", text: "Position de conduite haute, grand coffre : un choix confortable pour l'Atlas, la côte ou les longues distances." },
        { type: "h2", text: "Premium : pour les occasions spéciales" },
        { type: "p", text: "Pour un déplacement professionnel ou un événement, une berline premium apporte un confort supérieur." },
        { type: "p", text: "Vous hésitez ? Choisissez « Peu importe le modèle » dans la demande : l'agence vous propose le véhicule disponible le plus adapté." },
      ],
      en: [
        { type: "p", text: "The right vehicle mostly depends on three things: where you are going, with whom and with how much luggage." },
        { type: "h2", text: "City car: for town" },
        { type: "p", text: "Compact and easy to park, it suits stays in Marrakech and short trips." },
        { type: "h2", text: "SUV: for roads and mountains" },
        { type: "p", text: "High driving position, large boot: a comfortable choice for the Atlas, the coast or long distances." },
        { type: "h2", text: "Premium: for special occasions" },
        { type: "p", text: "For a business trip or an event, a premium sedan brings extra comfort." },
        { type: "p", text: "Not sure? Choose “Any model” in the request: the agency offers the most suitable available vehicle." },
      ],
    },
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
