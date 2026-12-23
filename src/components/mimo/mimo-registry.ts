export const mimoExpressions = [
  "waving",
  "heart-hug",
  "happy",
  "in-love",
  "sad",
  "crying",
  "tired",
  "sleeping",
  "overwhelmed",
  "irritated",
  "confused",
  "needy",
  "needs-space",
  "missing-you",
  "celebrating",
  "calendar",
  "clipboard",
  "alarm-clock",
  "drinking-water",
  "shopping-basket",
  "gift",
  "shells",
  "school-books",
  "stethoscope",
  "parcel",
  "cart",
  "coin",
  "phone",
  "caring",
  "listening",
  "relaxing",
] as const;

export type MimoExpression = (typeof mimoExpressions)[number];

export type MimoAsset = {
  expression: MimoExpression;
  label: string;
  /** Public path to an approved transparent asset. Undefined means the pose is still pending. */
  src?: string;
};

const labels: Record<MimoExpression, string> = {
  waving: "acenando",
  "heart-hug": "abraçando um coração",
  happy: "feliz",
  "in-love": "apaixonada",
  sad: "triste",
  crying: "chorando",
  tired: "cansada",
  sleeping: "dormindo",
  overwhelmed: "sobrecarregada",
  irritated: "irritada",
  confused: "confusa",
  needy: "carente",
  "needs-space": "precisando de espaço",
  "missing-you": "com saudade",
  celebrating: "comemorando",
  calendar: "segurando um calendário",
  clipboard: "segurando uma prancheta",
  "alarm-clock": "segurando um despertador",
  "drinking-water": "bebendo água",
  "shopping-basket": "com uma cesta de supermercado",
  gift: "segurando um presente",
  shells: "com conchinhas",
  "school-books": "com livros escolares",
  stethoscope: "com estetoscópio",
  parcel: "com uma encomenda",
  cart: "com um carrinho",
  coin: "com uma moeda",
  phone: "com um celular",
  caring: "fazendo carinho",
  listening: "escutando",
  relaxing: "relaxando",
};

const assetPaths: Partial<Record<MimoExpression, string>> = {
  waving: "/mimo/actions/waving.webp",
  calendar: "/mimo/reminders/calendar.webp",
  happy: "/mimo/emotions/happy.webp",
  celebrating: "/mimo/emotions/happy.webp",
  "drinking-water": "/mimo/routines/drinking-water.webp",
  "heart-hug": "/mimo/rewards/heart-hug.webp",
};

export const mimoRegistry = Object.fromEntries(
  mimoExpressions.map((expression) => [
    expression,
    { expression, label: labels[expression], src: assetPaths[expression] },
  ]),
) as Record<MimoExpression, MimoAsset>;

export function getMimoAsset(expression: MimoExpression): MimoAsset {
  return mimoRegistry[expression];
}
