export const COUNTRIES = [
  // Existing non-SIDS countries
  { name: "Afghanistan", lat: 33.9391, lng: 67.7100 },
  { name: "Albania", lat: 41.1533, lng: 20.1683 },
  { name: "Algeria", lat: 28.0339, lng: 1.6596 },
  { name: "Argentina", lat: -38.4161, lng: -63.6167 },
  { name: "Australia", lat: -25.2744, lng: 133.7751 },
  { name: "Austria", lat: 47.5162, lng: 14.5501 },
  { name: "Bangladesh", lat: 23.6850, lng: 90.3563 },
  { name: "Belgium", lat: 50.5039, lng: 4.4699 },
  { name: "Brazil", lat: -14.2350, lng: -51.9253 },
  { name: "Canada", lat: 56.1304, lng: -106.3468 },
  { name: "Chile", lat: -35.6751, lng: -71.5430 },
  { name: "China", lat: 35.8617, lng: 104.1954 },
  { name: "Colombia", lat: 4.5709, lng: -74.2973 },
  { name: "Costa Rica", lat: 9.7489, lng: -83.7534 },
  { name: "Denmark", lat: 56.2639, lng: 9.5018 },
  { name: "Egypt", lat: 26.8206, lng: 30.8025 },
  { name: "Ethiopia", lat: 9.1450, lng: 40.4897 },
  { name: "Finland", lat: 61.9241, lng: 25.7482 },
  { name: "France", lat: 46.2276, lng: 2.2137 },
  { name: "Germany", lat: 51.1657, lng: 10.4515 },
  { name: "Ghana", lat: 7.9465, lng: -1.0232 },
  { name: "Greece", lat: 39.0742, lng: 21.8243 },
  { name: "Iceland", lat: 64.9631, lng: -19.0208 },
  { name: "India", lat: 20.5937, lng: 78.9629 },
  { name: "Indonesia", lat: -0.7893, lng: 113.9213 },
  { name: "Iran", lat: 32.4279, lng: 53.6880 },
  { name: "Ireland", lat: 53.4129, lng: -8.2439 },
  { name: "Italy", lat: 41.8719, lng: 12.5674 },
  { name: "Japan", lat: 36.2048, lng: 138.2529 },
  { name: "Kenya", lat: -0.0236, lng: 37.9062 },
  { name: "Mexico", lat: 23.6345, lng: -102.5528 },
  { name: "Netherlands", lat: 52.1326, lng: 5.2913 },
  { name: "New Zealand", lat: -40.9006, lng: 174.8860 },
  { name: "Nigeria", lat: 9.0820, lng: 8.6753 },
  { name: "Norway", lat: 60.4720, lng: 8.4689 },
  { name: "Pakistan", lat: 30.3753, lng: 69.3451 },
  { name: "Peru", lat: -9.1900, lng: -75.0152 },
  { name: "Philippines", lat: 12.8797, lng: 121.7740 },
  { name: "Poland", lat: 51.9194, lng: 19.1451 },
  { name: "Portugal", lat: 39.3999, lng: -8.2245 },
  { name: "Russia", lat: 61.5240, lng: 105.3188 },
  { name: "South Africa", lat: -30.5595, lng: 22.9375 },
  { name: "South Korea", lat: 35.9078, lng: 127.7669 },
  { name: "Spain", lat: 40.4637, lng: -3.7492 },
  { name: "Sweden", lat: 60.1282, lng: 18.6435 },
  { name: "Switzerland", lat: 46.8182, lng: 8.2275 },
  { name: "Thailand", lat: 15.8700, lng: 100.9925 },
  { name: "Turkey", lat: 38.9637, lng: 35.2433 },
  { name: "Uganda", lat: 1.3733, lng: 32.2903 },
  { name: "United Arab Emirates", lat: 23.4241, lng: 53.8478 },
  { name: "United Kingdom", lat: 55.3781, lng: -3.4360 },
  { name: "United States", lat: 37.0902, lng: -95.7129 },
  { name: "Vietnam", lat: 14.0583, lng: 108.2772 },
  { name: "Guam", lat: 13.4443, lng: 144.7937 },

  // UN SIDS (Small Island Developing States) with isSIDS flag
  { name: "Antigua and Barbuda", lat: 17.0608, lng: -61.7964, isSIDS: true },
  { name: "Bahamas", lat: 25.0343, lng: -77.3963, isSIDS: true },
  { name: "Barbados", lat: 13.1939, lng: -59.5432, isSIDS: true },
  { name: "Belize", lat: 17.1899, lng: -88.4976, isSIDS: true },
  { name: "Cabo Verde", lat: 16.5388, lng: -23.0418, isSIDS: true },
  { name: "Comoros", lat: -11.6455, lng: 43.3333, isSIDS: true },
  { name: "Cook Islands", lat: -21.2367, lng: -159.7777, isSIDS: true },
  { name: "Cuba", lat: 21.5218, lng: -77.7812, isSIDS: true },
  { name: "Dominica", lat: 15.4150, lng: -61.3710, isSIDS: true },
  { name: "Dominican Republic", lat: 18.7357, lng: -70.1627, isSIDS: true },
  { name: "Fiji", lat: -17.7134, lng: 178.0650, isSIDS: true },
  { name: "Grenada", lat: 12.1165, lng: -61.6790, isSIDS: true },
  { name: "Guinea-Bissau", lat: 11.8037, lng: -15.1804, isSIDS: true },
  { name: "Guyana", lat: 4.8604, lng: -58.9302, isSIDS: true },
  { name: "Haiti", lat: 18.9712, lng: -72.2852, isSIDS: true },
  { name: "Jamaica", lat: 18.1096, lng: -77.2975, isSIDS: true },
  { name: "Kiribati", lat: 1.8709, lng: -157.3620, isSIDS: true },
  { name: "Maldives", lat: 3.2028, lng: 73.2207, isSIDS: true },
  { name: "Marshall Islands", lat: 7.1315, lng: 171.1845, isSIDS: true },
  { name: "Mauritius", lat: -20.3484, lng: 57.5522, isSIDS: true },
  { name: "Micronesia (Federated States of)", lat: 7.4256, lng: 150.5508, isSIDS: true },
  { name: "Nauru", lat: -0.5228, lng: 166.9315, isSIDS: true },
  { name: "Palau", lat: 7.5150, lng: 134.5825, isSIDS: true },
  { name: "Papua New Guinea", lat: -6.3149, lng: 143.9555, isSIDS: true },
  { name: "Samoa", lat: -13.7590, lng: -172.1046, isSIDS: true },
  { name: "Sao Tome and Principe", lat: 0.1864, lng: 6.6131, isSIDS: true },
  { name: "Seychelles", lat: -4.6796, lng: 55.4920, isSIDS: true },
  { name: "Singapore", lat: 1.3521, lng: 103.8198, isSIDS: true },
  { name: "Solomon Islands", lat: -9.6457, lng: 160.1562, isSIDS: true },
  { name: "Saint Kitts and Nevis", lat: 17.3578, lng: -62.7830, isSIDS: true },
  { name: "Saint Lucia", lat: 13.9094, lng: -60.9789, isSIDS: true },
  { name: "Saint Vincent and the Grenadines", lat: 13.2528, lng: -61.1971, isSIDS: true },
  { name: "Suriname", lat: 3.9193, lng: -56.0278, isSIDS: true },
  { name: "Timor-Leste", lat: -8.8742, lng: 125.7275, isSIDS: true },
  { name: "Tonga", lat: -21.1789, lng: -175.1982, isSIDS: true },
  { name: "Trinidad and Tobago", lat: 10.6918, lng: -61.2225, isSIDS: true },
  { name: "Tuvalu", lat: -7.1095, lng: 177.6493, isSIDS: true },
  { name: "Vanuatu", lat: -15.3767, lng: 166.9592, isSIDS: true },
  { name: "Bahrain", lat: 26.0667, lng: 50.5577, isSIDS: true },
  { name: "St. John USVI", lat: 18.3368, lng: -64.7281, isSIDS: true },
  { name: "St. Thomas USVI", lat: 18.3434, lng: -64.9312, isSIDS: true },
  { name: "St. Croix USVI", lat: 17.7246, lng: -64.8348, isSIDS: true },
  { name: "Bahrain", lat: 26.0667, lng: 50.5577, isSIDS: true }
];

export const EXAMPLE_QUERIES = [
  "Map SDG 13 climate-driven deforestation hotspots in the Amazon rainforest",
  "Show SDG 7 renewable energy infrastructure and SDG 13 climate resilience zones in Iceland",
  "Identify SDG 14 coral reef degradation and protection areas in the Great Barrier Reef",
  "Map SDG 7 solar panel installations and SDG 13 emissions reductions across Germany",
  "Show SDG 3 & SDG 11 air quality patterns and exposure risk in New Delhi neighborhoods",
  "Analyze SDG 11 urban green space and SDG 3 health co-benefits in Singapore",
  "Map SDG 13 & SDG 14 coastal erosion and adaptation projects in the Maldives",
  "Show SDG 7 wind farm locations and SDG 13 grid integration potential in Denmark",
  "Identify SDG 6 water stress regions and SDG 2 food security risks in Sub-Saharan Africa",
  "Map SDG 2 sustainable agriculture zones and SDG 15 ecosystem impacts in Costa Rica",
  "Map SDG 6 drinking water access, SDG 3 disease risk, and SDG 11 informal settlements in Lagos",
  "Show SDG 7 rooftop solar adoption and SDG 13 heatwave vulnerability by neighborhood in Los Angeles",
  "Analyze SDG 2 smallholder crop yields and SDG 13 drought exposure for rural Kenya counties",
  "Map SDG 14 mangrove loss, SDG 15 biodiversity corridors, and SDG 13 sea-level rise in Bangladesh",
  "Show SDG 11 public transit coverage and SDG 3 respiratory health indicators in Mexico City",
  "Identify SDG 6 groundwater depletion, SDG 2 irrigation demand, and SDG 13 temperature trends in northern India",
  "Map SDG 7 offshore wind zones, SDG 14 marine protected areas, and SDG 13 emission pathways in the North Sea",
  "Show SDG 3 hospital accessibility and SDG 10 inequality hotspots in urban Brazil favelas"
];

export const SUSTAINABILITY_TOPICS = [
  { id: "water", name: "Water Resources & Quality", sdgs: [6, 14] },
  { id: "waste", name: "Waste Management", sdgs: [12] },
  { id: "energy", name: "Clean Energy", sdgs: [7, 13] },
  { id: "food", name: "Food Security & Agriculture", sdgs: [2] },
  { id: "habitat", name: "Habitat Protection & Biodiversity", sdgs: [14, 15] },
  { id: "cultural", name: "Cultural Heritage", sdgs: [11] },
  { id: "tourism", name: "Tourism Impact", sdgs: [8, 12] },
  { id: "climate", name: "Climate Action", sdgs: [13] },
  { id: "air-quality", name: "Air Quality", sdgs: [3, 11] },
  { id: "urban", name: "Sustainable Cities", sdgs: [11] },
  { id: "ocean", name: "Ocean Health", sdgs: [14] },
  { id: "forest", name: "Forest Conservation", sdgs: [15] },
  { id: "transport", name: "Sustainable Transportation", sdgs: [11] },
  { id: "education", name: "Environmental Education", sdgs: [4, 13] },
  { id: "health", name: "Public Health", sdgs: [3] },
  { id: "poverty", name: "Poverty Alleviation", sdgs: [1] },
  { id: "equality", name: "Gender Equality", sdgs: [5] },
  { id: "employment", name: "Green Jobs & Economy", sdgs: [8] },
  { id: "infrastructure", name: "Sustainable Infrastructure", sdgs: [9] },
  { id: "inequality", name: "Reduced Inequalities", sdgs: [10] },
  { id: "consumption", name: "Responsible Consumption", sdgs: [12] },
  { id: "peace", name: "Peace & Justice", sdgs: [16] },
  { id: "partnerships", name: "Global Partnerships", sdgs: [17] },
  { id: "land", name: "Land Degradation", sdgs: [15] },
  { id: "disaster", name: "Disaster Resilience", sdgs: [11, 13] }
];

export const SDG_COLORS = {
  1: "#E5243B",
  2: "#DDA63A",
  3: "#4C9F38",
  4: "#C5192D",
  5: "#FF3A21",
  6: "#26BDE2",
  7: "#FCC30B",
  8: "#A21942",
  9: "#FD6925",
  10: "#DD1367",
  11: "#FD9D24",
  12: "#BF8B2E",
  13: "#3F7E44",
  14: "#0A97D9",
  15: "#56C02B",
  16: "#00689D",
  17: "#19486A"
};

export const SDG_INFO = [
  {
    number: 1,
    name: "No Poverty",
    icon: "fa-solid fa-hand-holding-heart",
    description: "End poverty in all its forms everywhere, focusing on income, access to services and social protection."
  },
  {
    number: 2,
    name: "Zero Hunger",
    icon: "fa-solid fa-wheat-awn",
    description: "End hunger, achieve food security, improve nutrition and promote sustainable agriculture."
  },
  {
    number: 3,
    name: "Good Health",
    icon: "fa-solid fa-heart-pulse",
    description: "Ensure healthy lives and promote well-being for all at all ages."
  },
  {
    number: 4,
    name: "Quality Education",
    icon: "fa-solid fa-book-open",
    description: "Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all."
  },
  {
    number: 5,
    name: "Gender Equality",
    icon: "fa-solid fa-venus-mars",
    description: "Achieve gender equality and empower all women and girls."
  },
  {
    number: 6,
    name: "Clean Water",
    icon: "fa-solid fa-droplet",
    description: "Ensure availability and sustainable management of water and sanitation for all."
  },
  {
    number: 7,
    name: "Clean Energy",
    icon: "fa-solid fa-bolt",
    description: "Ensure access to affordable, reliable, sustainable and modern energy for all."
  },
  {
    number: 8,
    name: "Decent Work",
    icon: "fa-solid fa-briefcase",
    description: "Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all."
  },
  {
    number: 9,
    name: "Innovation",
    icon: "fa-solid fa-industry",
    description: "Build resilient infrastructure, promote inclusive and sustainable industrialization and foster innovation."
  },
  {
    number: 10,
    name: "Reduced Inequalities",
    icon: "fa-solid fa-scale-balanced",
    description: "Reduce inequality within and among countries."
  },
  {
    number: 11,
    name: "Sustainable Cities",
    icon: "fa-solid fa-city",
    description: "Make cities and human settlements inclusive, safe, resilient and sustainable."
  },
  {
    number: 12,
    name: "Responsible Consumption",
    icon: "fa-solid fa-recycle",
    description: "Ensure sustainable consumption and production patterns."
  },
  {
    number: 13,
    name: "Climate Action",
    icon: "fa-solid fa-temperature-high",
    description: "Take urgent action to combat climate change and its impacts."
  },
  {
    number: 14,
    name: "Life Below Water",
    icon: "fa-solid fa-fish",
    description: "Conserve and sustainably use the oceans, seas and marine resources for sustainable development."
  },
  {
    number: 15,
    name: "Life on Land",
    icon: "fa-solid fa-tree",
    description: "Protect, restore and promote sustainable use of terrestrial ecosystems and halt biodiversity loss."
  },
  {
    number: 16,
    name: "Peace & Justice",
    icon: "fa-solid fa-dove",
    description: "Promote peaceful and inclusive societies, provide access to justice and build effective, accountable institutions."
  },
  {
    number: 17,
    name: "Partnerships",
    icon: "fa-solid fa-handshake",
    description: "Strengthen the means of implementation and revitalize the global partnership for sustainable development."
  }
];