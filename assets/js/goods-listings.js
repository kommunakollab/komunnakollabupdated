import { db } from "./firebase.js";
import { collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const defaultListings = [
  {
    ownerName: "Gab",
    title: "Fender FA-345CE Acoustic Guitar",
    description: "Warm acoustic tone for practice, songwriting, and small sessions.",
    category: "guitar",
    price: 500,
    image: "assets/img/Guitar for rent.jpg"
  },
  {
    ownerName: "Aira",
    title: "Jackson V-Shape Electric Guitar",
    description: "Bright, punchy tone for rock and lead sessions.",
    category: "guitar",
    price: 700,
    image: "assets/img/Eguitar.jpg"
  },
  {
    ownerName: "Ken",
    title: "Pearl Session Studio Drum Kit",
    description: "A full drum kit for band practice and recording.",
    category: "drums",
    price: 1200,
    image: "assets/img/drums.jpg"
  }
];

const grid = document.getElementById("equipmentGrid");
const searchInput = document.getElementById("equipmentSearch");
const categorySelect = document.getElementById("equipmentCategory");
const status = document.getElementById("equipmentStatus");
let listings = [...defaultListings];

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text) element.textContent = text;
  return element;
}

function makePlaceholder() {
  const placeholder = makeElement(
    "div",
    "w-full h-52 bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center text-gray-300",
    ""
  );
  const icon = makeElement("span", "text-5xl mb-2", "♫");
  const label = makeElement("span", "text-sm", "Equipment photo unavailable");
  placeholder.append(icon, label);
  return placeholder;
}

function addImage(card, listing) {
  if (!listing.image) {
    card.append(makePlaceholder());
    return;
  }

  try {
    const imageUrl = new URL(listing.image, window.location.href);
    if (imageUrl.protocol !== "https:" && imageUrl.origin !== window.location.origin) {
      card.append(makePlaceholder());
      return;
    }

    const image = makeElement("img", "w-full h-52 object-cover");
    image.src = imageUrl.href;
    image.alt = `${listing.title} rental listing`;
    image.addEventListener("error", () => image.replaceWith(makePlaceholder()), { once: true });
    card.append(image);
  } catch (error) {
    card.append(makePlaceholder());
  }
}

function renderListings() {
  const search = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;
  const filtered = listings.filter((listing) => {
    const matchesSearch = `${listing.ownerName} ${listing.title} ${listing.category}`
      .toLowerCase()
      .includes(search);
    return matchesSearch && (category === "all" || listing.category === category);
  });

  grid.replaceChildren();

  if (!filtered.length) {
    grid.append(makeElement("p", "col-span-full text-center text-gray-300", "No equipment matches your search."));
    return;
  }

  filtered.forEach((listing) => {
    const card = makeElement("article", "bg-black/60 border border-white/20 rounded-xl overflow-hidden");
    addImage(card, listing);

    const content = makeElement("div", "p-4");
    const ownerLine = makeElement("div", "flex items-center justify-between gap-2");
    ownerLine.append(makeElement("h2", "text-xl font-semibold", listing.ownerName || "Community member"));
    const itemName = makeElement("p", "text-gray-200 mt-2", listing.title || "Community equipment");
    const category = makeElement("p", "text-sm text-gray-400 mt-1 capitalize", listing.category || "Other");
    const description = makeElement("p", "text-sm text-gray-300 mt-3 min-h-10", listing.description || "Community equipment listing.");
    const price = makeElement("p", "text-orange-300 font-semibold mt-3", `₱${Number(listing.price || 0).toLocaleString("en-PH")} / day`);
    const details = makeElement("a", "mt-4 block w-full bg-orange-600 hover:bg-orange-700 text-black font-semibold py-2 rounded-lg text-center", "View details");
    const params = new URLSearchParams({
      title: listing.ownerName || "Community member",
      model: listing.title || "Community equipment",
      description: listing.description || "Community equipment listing.",
      year: "Community listing",
      price: String(Number(listing.price || 0))
    });
    details.href = `goods_details.html?${params.toString()}`;

    ownerLine.classList.add("min-h-7");
    content.append(ownerLine, itemName, category, description, price, details);
    card.append(content);
    grid.append(card);
  });
}

function mapCommunityListing(documentSnapshot) {
  const data = documentSnapshot.data();
  const rawCategory = (data.category || "other").toLowerCase();
  const category = {
    mic: "vocals",
    mics: "vocals",
    microphone: "vocals",
    microphones: "vocals",
    keyboard: "keys",
    keyboards: "keys",
    percussion: "drums"
  }[rawCategory] || rawCategory;

  return {
    ownerName: data.ownerName || "Community member",
    title: data.title || data.equip || "Community equipment",
    description: data.description || data.details || "Community equipment listing.",
    category,
    price: Number(data.price) || 0,
    image: data.photo || "",
    createdAt: data.createdAt?.toMillis?.() || 0,
  };
}

searchInput.addEventListener("input", renderListings);
categorySelect.addEventListener("change", renderListings);
renderListings();
status.textContent = "Loading community listings...";

onSnapshot(collection(db, "goods_public"), (snapshot) => {
  const communityListings = snapshot.docs.map(mapCommunityListing);
  communityListings.sort((first, second) => second.createdAt - first.createdAt);
  listings = [...defaultListings, ...communityListings];
  status.textContent = communityListings.length
    ? `${communityListings.length} live community listing${communityListings.length === 1 ? "" : "s"} loaded.`
    : "No community listings have been posted yet.";
  renderListings();
}, (error) => {
  console.error("Could not load public equipment listings:", error);
  listings = [...defaultListings];
  renderListings();
  status.textContent = "Community listings are unavailable right now.";
});
