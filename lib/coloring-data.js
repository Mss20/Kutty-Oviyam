// Central Coloring Practice Data - Exactly 10 Cards with images
export const coloringCards = [
  {
    id: "coloring-01",
    cardNumber: 1,
    title: "Happy Bee",
    description: "Color the cheerful little bumblebee with bright colors!",
    image: "/images/coloring/bee.jpg",
    icon: "🐝",
    characterColors: ["#fac418", "#f37825", "#1b1b1d", "#86c8f5", "#f75567", "#ffffff"],
  },
  {
    id: "coloring-02",
    cardNumber: 2,
    title: "Playful Puppy",
    description: "Color the cute and friendly puppy dog!",
    image: "/images/coloring/dog.jpg",
    icon: "🐶",
    characterColors: ["#ea7220", "#f8d5b7", "#7b2316", "#298fc8", "#eb6976", "#1c1c1c"],
  },
  {
    id: "coloring-03",
    cardNumber: 3,
    title: "Dora Explorer",
    description: "Color Dora on a fun exciting adventure!",
    image: "/images/coloring/dora.jpg",
    icon: "🎒",
    characterColors: ["#643319", "#eb4f94", "#f46d22", "#9857ae", "#f5c096", "#fcd52d"],
  },
  {
    id: "coloring-04",
    cardNumber: 4,
    title: "Doraemon",
    description: "Color everyone's favorite cute robotic cat!",
    image: "/images/coloring/doraemon.jpg",
    icon: "🐱",
    characterColors: ["#0b80c5", "#cf1a21", "#f0c20c", "#871219", "#ea5a4d", "#ffffff"],
  },
  {
    id: "coloring-05",
    cardNumber: 5,
    title: "Baby Elephant",
    description: "Color the sweet and gentle little elephant!",
    image: "/images/coloring/elephant.jpg",
    icon: "🐘",
    characterColors: ["#84bfe1", "#3376ab", "#ddbe89", "#d45057", "#4b8ebf", "#ffffff"],
  },
  {
    id: "coloring-06",
    cardNumber: 6,
    title: "Little Fish",
    description: "Color the happy fish swimming in the water!",
    image: "/images/coloring/fish.jpg",
    icon: "🐟",
    characterColors: ["#f5731c", "#f9b924", "#d93f25", "#6a2113", "#eb5638", "#ffffff"],
  },
  {
    id: "coloring-07",
    cardNumber: 7,
    title: "Mushroom House",
    description: "Color the magical fairy mushroom house in the woods!",
    image: "/images/coloring/mushroom.jpg",
    icon: "🍄",
    characterColors: ["#e32128", "#70b526", "#eaf0a8", "#fae74a", "#b576b2", "#f7afb5"],
  },
  {
    id: "coloring-08",
    cardNumber: 8,
    title: "Playground Fun",
    description: "Color the children playing on the slide and swings!",
    image: "/images/coloring/playground.png",
    icon: "🛝",
    characterColors: ["#3a8ee6", "#f15a24", "#7ac143", "#fcee21", "#ec1c24", "#8c6239"],
  },
  {
    id: "coloring-09",
    cardNumber: 9,
    title: "Bright Rainbow",
    description: "Color the beautiful sky and smiling sun rainbow!",
    image: "/images/coloring/rainbow.jpg",
    icon: "🌈",
    characterColors: ["#ee3b3b", "#f57c20", "#ffd214", "#43b929", "#2980b9", "#8e44ad"],
  },
  {
    id: "coloring-10",
    cardNumber: 10,
    title: "Magic Unicorn",
    description: "Color the wondrous winged unicorn in the clouds!",
    image: "/images/coloring/unicorn.jpg",
    icon: "🦄",
    characterColors: ["#fae639", "#88c9eb", "#f47385", "#fae1b8", "#e3b03b", "#ffffff"],
  },
];

export function getColoringCard(id) {
  return coloringCards.find((c) => c.id === id) || null;
}

export function getAllColoringCards() {
  return coloringCards;
}
