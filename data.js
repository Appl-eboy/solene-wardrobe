/* Solène — collection data
   Prices are in cents. Variant ids are stable so a bag can hold a size. */

(() => {
  const SIZES = ["XS", "S", "M", "L"];
  const SHOE_SIZES = ["37", "38", "39", "40", "41"];
  const ONE_SIZE = ["One size"];

  let nextId = 4000;
  const variants = (titles, soldOut = []) =>
    titles.map((title) => ({ id: ++nextId, title, available: !soldOut.includes(title) }));

  const looks = [
    {
      name: "Sand",
      line: "A loose linen suit worn with nothing underneath but a tank and the sun.",
      tone: "#e9dfd0",
      model: "img/look1-model.webp",
      alt: "Model in a sand linen blazer and wide trousers",
      pieces: [
        { handle: "linen-blazer", title: "Oversized linen blazer", price: 28000, image: "img/look1-a.webp", spot: [22, 30], variants: variants(SIZES) },
        { handle: "linen-trousers", title: "Wide linen trousers", price: 19000, image: "img/look1-b.webp", spot: [62, 70], variants: variants(SIZES, ["L"]) },
        { handle: "leather-sandals", title: "Tan leather sandals", price: 16000, compareAt: 21000, image: "img/look1-c.webp", spot: [66, 97], variants: variants(SHOE_SIZES) },
      ],
    },
    {
      name: "Terracotta",
      line: "One knitted dress in the colour of roof tiles, and a bag big enough for the market.",
      tone: "#e6cdbd",
      model: "img/look2-model.webp",
      alt: "Model in a terracotta knit dress with a raffia tote",
      pieces: [
        { handle: "knit-dress", title: "Ribbed knit midi dress", price: 24000, image: "img/look2-a.webp", spot: [54, 38], variants: variants(SIZES) },
        { handle: "raffia-tote", title: "Woven raffia tote", price: 14500, image: "img/look2-b.webp", spot: [24, 70], variants: variants(ONE_SIZE) },
        { handle: "suede-mules", title: "Flat suede mules", price: 13500, image: "img/look2-c.webp", spot: [64, 97], variants: variants(SHOE_SIZES, ["37"]) },
      ],
    },
    {
      name: "Ink",
      line: "Evening tailoring with the jacket left at home: a waistcoat, a long trouser, a flat shoe.",
      tone: "#d5d3d0",
      model: "img/look3-model.webp",
      alt: "Model in a black waistcoat and wide trousers",
      pieces: [
        { handle: "tailored-waistcoat", title: "Tailored waistcoat", price: 21000, image: "img/look3-a.webp", spot: [36, 30], variants: variants(SIZES) },
        { handle: "column-trousers", title: "Column trousers", price: 23000, image: "img/look3-b.webp", spot: [66, 68], variants: variants(SIZES) },
        { handle: "leather-loafers", title: "Soft leather loafers", price: 26000, image: "img/look3-c.webp", spot: [66, 96], variants: variants(SHOE_SIZES) },
      ],
    },
    {
      name: "Sky",
      line: "A shirt two sizes up, white denim and a small bag worn across the body.",
      tone: "#d3dee6",
      model: "img/look4-model.webp",
      alt: "Model in a pale blue shirt and white jeans",
      pieces: [
        { handle: "poplin-shirt", title: "Oversized poplin shirt", price: 15500, image: "img/look4-a.webp", spot: [72, 25], variants: variants(SIZES) },
        { handle: "white-jeans", title: "Wide white jeans", price: 17500, compareAt: 22000, image: "img/look4-b.webp", spot: [62, 70], variants: variants(SIZES) },
        { handle: "belt-bag", title: "Leather belt bag", price: 19500, image: "img/look4-c.webp", spot: [35, 36], variants: variants(ONE_SIZE) },
      ],
    },
    {
      name: "Butter",
      line: "A slip dress the colour of butter, with a soft cardigan thrown over it for the walk home.",
      tone: "#ece2bd",
      model: "img/look5-model.webp",
      alt: "Model in a butter slip dress with a cream cardigan",
      pieces: [
        { handle: "slip-dress", title: "Bias-cut slip dress", price: 22000, image: "img/look5-a.webp", spot: [50, 62], variants: variants(SIZES, ["XS"]) },
        { handle: "cotton-cardigan", title: "Fine cotton cardigan", price: 16500, image: "img/look5-b.webp", spot: [20, 36], variants: variants(SIZES) },
        { handle: "shoulder-bag", title: "Small shoulder bag", price: 29000, image: "img/look5-c.webp", spot: [86, 37], variants: variants(ONE_SIZE) },
      ],
    },
  ];

  const details = {
    "linen-blazer": { detail: "Cut a size up on purpose, with a soft shoulder and deep patch pockets.", material: "100% European linen, half lined", fit: "Oversized. Take your usual size." },
    "linen-trousers": { detail: "High on the waist with two pleats, falling wide and straight to the floor.", material: "100% European linen", fit: "True to size, long in the leg." },
    "leather-sandals": { detail: "Two wide straps on a flat leather sole that softens with wear.", material: "Vegetable-tanned leather", fit: "True to size." },
    "knit-dress": { detail: "A close ribbed column to mid-calf, with a high neck and a cut-away shoulder.", material: "Cotton and viscose rib", fit: "Close fit. Size up for an easier line." },
    "raffia-tote": { detail: "Hand-woven, unlined, and big enough for a towel and a book.", material: "Natural raffia", fit: "34 cm wide, 30 cm tall." },
    "suede-mules": { detail: "A closed toe, an open back and no heel to speak of.", material: "Suede with a leather sole", fit: "Runs slightly small." },
    "tailored-waistcoat": { detail: "Made to be worn alone, with a deep V and five covered buttons.", material: "Wool blend, fully lined", fit: "Fitted. True to size." },
    "column-trousers": { detail: "A long clean line from a high waist, pressed with a single crease.", material: "Wool blend", fit: "True to size, long in the leg." },
    "leather-loafers": { detail: "A classic penny loafer on a slightly heavier sole.", material: "Polished calf leather", fit: "True to size." },
    "poplin-shirt": { detail: "A man's shirt in proportion, with a dropped shoulder and a long tail.", material: "100% cotton poplin", fit: "Oversized. Size down for a closer fit." },
    "white-jeans": { detail: "Rigid white denim cut wide through the leg, sitting just above the hip.", material: "100% cotton denim", fit: "True to size." },
    "belt-bag": { detail: "Worn at the waist or across the body, with one brass turn-lock.", material: "Smooth calf leather", fit: "19 cm wide. Strap adjusts 80 to 115 cm." },
    "slip-dress": { detail: "Cut on the bias so it moves, with a cowl neck and fine straps.", material: "Washed satin", fit: "Skims the body. True to size." },
    "cotton-cardigan": { detail: "A fine knit with a deep V and shell buttons, good open or closed.", material: "100% organic cotton", fit: "Relaxed. True to size." },
    "shoulder-bag": { detail: "A small curved bag that sits under the arm on a fixed strap.", material: "Smooth calf leather", fit: "24 cm wide, 14 cm tall." },
  };

  for (const look of looks) {
    for (const piece of look.pieces) Object.assign(piece, details[piece.handle]);
  }

  const pieces = Object.fromEntries(looks.flatMap((look) => look.pieces).map((p) => [p.handle, p]));

  const ring = {
    eyebrow: "Vol. 02 · The edit",
    title: "Eight ways\nto wear it.",
    looks: [
      { name: "Off duty", line: "The suit jacket with jeans, because the trousers were at the cleaner's.", tone: "#e9dfd0", model: "img/ring1.webp", alt: "Model seen from above in a linen blazer and white jeans", pieces: ["linen-blazer", "white-jeans", "leather-loafers"], spots: [[22, 40], [40, 72], [60, 94]] },
      { name: "Market day", line: "The knit dress, the small bag, and shoes you can walk a long way in.", tone: "#e6cdbd", model: "img/ring2.webp", alt: "Model seen from above in a terracotta knit dress", pieces: ["knit-dress", "shoulder-bag", "leather-sandals"], spots: [[40, 60], [78, 46], [60, 92]] },
      { name: "Half tailored", line: "A waistcoat on top, linen below. Smart to the waist and no further.", tone: "#ded6c8", model: "img/ring3.webp", alt: "Model seen from above in a waistcoat and linen trousers", pieces: ["tailored-waistcoat", "linen-trousers", "suede-mules"], spots: [[40, 40], [62, 72], [55, 95]] },
      { name: "First coffee", line: "A big shirt, a long trouser and both hands free.", tone: "#d3dee6", model: "img/ring4.webp", alt: "Model seen from above in a blue shirt and black trousers", pieces: ["poplin-shirt", "column-trousers", "belt-bag"], spots: [[75, 32], [62, 74], [32, 50]] },
      { name: "Late dinner", line: "The slip dress with the blazer over the shoulders for when the sun goes.", tone: "#ece2bd", model: "img/ring5.webp", alt: "Model seen from above in a slip dress with a blazer", pieces: ["slip-dress", "linen-blazer", "leather-sandals"], spots: [[50, 62], [18, 48], [62, 94]] },
      { name: "Sunday", line: "A cardigan worn as a top, white denim and a bag for the bread.", tone: "#efe6d6", model: "img/ring6.webp", alt: "Model seen from above in a cardigan and white jeans", pieces: ["cotton-cardigan", "white-jeans", "raffia-tote"], spots: [[68, 38], [66, 72], [18, 78]] },
      { name: "Long weekend", line: "The shirt left open, the linen trousers, and sandals all day.", tone: "#d9e2e4", model: "img/ring7.webp", alt: "Model seen from above in an open shirt and linen trousers", pieces: ["poplin-shirt", "linen-trousers", "leather-sandals"], spots: [[78, 38], [40, 72], [60, 93]] },
      { name: "Gallery", line: "Black on top, white below, one small bag. It always works.", tone: "#dcdad6", model: "img/ring8.webp", alt: "Model seen from above in a waistcoat and white jeans", pieces: ["tailored-waistcoat", "white-jeans", "shoulder-bag"], spots: [[52, 50], [40, 78], [86, 44]] },
    ],
  };

  const money = (cents) =>
    "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 });

  const pad = (n) => String(n).padStart(2, "0");

  window.SOLENE = {
    COLLECTION: { season: "Resort 2027", title: "Soft tailoring\nfor long days." },
    WARDROBE: { season: "Resort 2027", title: "One wardrobe.\nFive moods." },
    LOOKS: looks,
    PIECES: pieces,
    RING: ring,
    money,
    pad,
  };
})();
