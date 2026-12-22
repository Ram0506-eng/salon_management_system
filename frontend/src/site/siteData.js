export const salonDetails = {
  address: import.meta.env.VITE_SALON_ADDRESS || "",
  phone: import.meta.env.VITE_SALON_PHONE || "",
  email: import.meta.env.VITE_SALON_CONTACT_EMAIL || "",
  hours: import.meta.env.VITE_SALON_HOURS || ""
};

export const serviceImages = [
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1562088287-bde35a1ea917?auto=format&fit=crop&w=1000&q=85"
];

export const galleryItems = [
  { id: "look-01", title: "Soft movement", category: "Cut & shape", alt: "Soft, natural movement through long hair", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1100&q=85", shape: "tall" },
  { id: "look-02", title: "A little texture", category: "Texture", alt: "Natural texture and shape in a close portrait", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85", shape: "wide" },
  { id: "look-03", title: "Warm dimension", category: "Colour", alt: "Warm dimensional colour in a fashion portrait", image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1000&q=85", shape: "square" },
  { id: "look-04", title: "The polished finish", category: "Styling", alt: "A polished, understated editorial hair look", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=85", shape: "tall" },
  { id: "look-05", title: "Easy layers", category: "Cut & shape", alt: "Relaxed layers with a natural finish", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85", shape: "square" },
  { id: "look-06", title: "Sculpted and simple", category: "Styling", alt: "A sculpted contemporary beauty look", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85", shape: "wide" },
  { id: "look-07", title: "Soft shine", category: "Colour", alt: "A softly lit portrait showing healthy-looking shine", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=85", shape: "tall" },
  { id: "look-08", title: "Natural form", category: "Texture", alt: "Natural curls with defined shape", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1000&q=85", shape: "square" },
  { id: "look-09", title: "An evening look", category: "Styling", alt: "An evening-ready editorial beauty portrait", image: "https://images.unsplash.com/photo-1524502397800-2eeaad7c3fe5?auto=format&fit=crop&w=1000&q=85", shape: "wide" }
];

export const articles = [
  {
    slug: "the-consultation-before-the-cut",
    title: "The consultation is part of the cut",
    category: "In the chair",
    published: "2026-12-09",
    readMinutes: 4,
    excerpt: "A few thoughtful questions at the start can make the rest of your appointment feel easy.",
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1100&q=85",
    alt: "A stylist preparing a salon chair for a consultation",
    paragraphs: [
      "The best appointments begin before the scissors come out. A useful consultation gives you and your stylist time to talk through what you like, what you would rather avoid, and how much time you want to spend styling at home.",
      "Bring a reference if it helps, but describe the feeling as well as the picture. Hair texture, length and daily routine all shape what will work in practice.",
      "There is no need to arrive with a finished plan. A clear conversation is a good place to find one together."
    ]
  },
  {
    slug: "a-colour-plan-that-feels-like-you",
    title: "A colour plan that still feels like you",
    category: "Colour notes",
    published: "2026-11-18",
    readMinutes: 5,
    excerpt: "How to talk about tone, upkeep and the small changes that make colour feel personal.",
    image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1100&q=85",
    alt: "A close view of softly lit hair colour",
    paragraphs: [
      "Colour is more than choosing a shade. The way it sits with your natural base, the light you spend time in and the amount of upkeep you want all matter.",
      "At your appointment, tell your stylist what you enjoy about your current colour and what you hope to change. Photos can help establish tone, while a conversation about maintenance keeps the plan realistic.",
      "A thoughtful colour result should feel considered on day one and comfortable to live with afterwards."
    ]
  },
  {
    slug: "small-habits-for-healthier-looking-hair",
    title: "Small habits for healthier-looking hair",
    category: "Care & routine",
    published: "2026-10-28",
    readMinutes: 3,
    excerpt: "A simple routine can be more useful than a crowded shelf of products.",
    image: "https://images.unsplash.com/photo-1600428853876-fb5a850b444f?auto=format&fit=crop&w=1100&q=85",
    alt: "Hair care products arranged beside a mirror",
    paragraphs: [
      "A routine does not need to be complicated to feel good. Start with products suited to your hair and scalp, and give each step enough time to work.",
      "Gentle handling matters too. Detangle patiently, use heat thoughtfully and ask your stylist which small changes would make the biggest difference for your hair.",
      "If you are unsure where to begin, bring your current routine to your next consultation. A few practical adjustments can be easier to keep up with than a complete reset."
    ]
  },
  {
    slug: "what-to-bring-to-your-first-visit",
    title: "What to bring to your first visit",
    category: "In the chair",
    published: "2026-10-06",
    readMinutes: 3,
    excerpt: "A few useful notes can help your first appointment feel more like a conversation.",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1100&q=85",
    alt: "A relaxed portrait in soft natural light",
    paragraphs: [
      "You do not need to prepare anything elaborate. A reference image, a note about your usual routine and an idea of how much styling time you prefer can all help.",
      "If you have questions about a service, share them when you book or at the start of your visit. Your stylist can talk through what is involved before you decide.",
      "Most importantly, arrive as you are. The appointment is a chance to work out what feels right for you."
    ]
  },
  {
    slug: "finding-a-style-you-can-live-in",
    title: "Finding a style you can live in",
    category: "Style notes",
    published: "2026-09-16",
    readMinutes: 4,
    excerpt: "The right reference is one that fits your day, not only the photograph.",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1100&q=85",
    alt: "A contemporary fashion portrait with an effortless finish",
    paragraphs: [
      "A style can look beautiful in a photograph and still feel wrong for your everyday life. Think about how you like to wear your hair, how often you want to style it and what you are ready to change.",
      "A good reference gives your stylist a starting point. Be open about what you like in it, whether that is the shape, the movement or the overall mood.",
      "Together you can make those details work with your own hair and routine."
    ]
  },
  {
    slug: "a-gentler-wash-day",
    title: "A gentler wash day",
    category: "Care & routine",
    published: "2026-08-21",
    readMinutes: 3,
    excerpt: "A calm wash-day routine starts with a little patience and the right questions.",
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=1100&q=85",
    alt: "A quiet bathroom shelf with hair-care essentials",
    paragraphs: [
      "Use a routine that feels manageable. Take time to rinse thoroughly, handle wet hair gently and choose products that suit your scalp and texture.",
      "What works for someone else may not suit your hair. If your scalp is uncomfortable or your routine is not giving you the result you want, ask a professional for guidance.",
      "Small, consistent habits are often easier to maintain than a long list of steps."
    ]
  }
];

export const faqItems = [
  { category: "Appointments", question: "How do I book a visit?", answer: "Choose Book a visit, select a service and a preferred time, then choose from the stylists available for that appointment. You will need a client account to complete a booking." },
  { category: "Appointments", question: "Can I choose my stylist?", answer: "Yes. Once you choose a service and time, the booking flow lists stylists who are available for that slot." },
  { category: "Appointments", question: "Can I change or cancel an appointment?", answer: "Sign in and open My appointments. Eligible future bookings can be cancelled there; to choose a different time, make a new booking after cancelling." },
  { category: "Appointments", question: "When is my appointment confirmed?", answer: "A booking is confirmed when it appears in My appointments after you complete the booking form." },
  { category: "Services", question: "How do I choose the right service?", answer: "Explore the service menu and read the descriptions. If you are unsure, choose the closest match and add a note for your stylist when booking." },
  { category: "Services", question: "Are prices and durations shown?", answer: "The service page displays the price and duration set by the salon for each active service. Ask the studio if you need help understanding what is included." },
  { category: "Accounts", question: "Do I need an account to book?", answer: "Yes. Create a client account to book and keep your appointments together in one place." },
  { category: "Accounts", question: "I am a stylist. How do I get access?", answer: "Stylist accounts are created by the salon administrator. Ask your administrator to set up your account." }
];

export const galleryCategories = ["All looks", "Cut & shape", "Colour", "Texture", "Styling"];
export const journalCategories = ["All stories", ...new Set(articles.map(article => article.category))];

export function slugify(value) {
  return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function bookingPathFor(user) {
  if (!user) return "/book";
  if (user.role === "CLIENT") return "/app/book";
  if (user.role === "STYLIST") return "/app/availability";
  return "/app/dashboard";
}
