/* ============================
   FIREBASE SETUP
============================= */
const firebaseConfig = {
  apiKey: "AIzaSyCW54uiSqmP0_ruZnp7MGBAtp6v3G9XD4A",
  authDomain: "kommunakollab.firebaseapp.com",
  projectId: "kommunakollab",
  storageBucket: "kommunakollab.appspot.com",
  messagingSenderId: "804121046636",
  appId: "1:804121046636:web:7bfb3e6a0cd48f0eea7249",
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

/* ============================
   DOM ELEMENTS
============================= */
const postFeed = document.getElementById("postFeed");
const postBtn = document.getElementById("postBtn");
const postInput = document.getElementById("postInput");

function hideName(name) {
  if (!name) return "Anonymous";
  if (name.length <= 2) return name;
  return name[0] + "*".repeat(name.length - 2) + name[name.length - 1];
}

function createPostCard(post) {
  const card = document.createElement("article");
  card.className = "bg-black/60 p-5 rounded-xl border border-white/10";

  const header = document.createElement("div");
  header.className = "flex items-center gap-3 mb-3";

  const avatar = document.createElement("img");
  avatar.src = post.avatar || "assets/img/defaultpfp.png";
  avatar.alt = "";
  avatar.className = "w-12 h-12 rounded-full object-cover border";

  const name = document.createElement("div");
  name.className = "font-semibold";
  name.textContent = post.name || "Anonymous";
  header.append(avatar, name);

  const text = document.createElement("p");
  text.className = "text-gray-200";
  text.textContent = post.text || "";
  card.append(header, text);

  return card;
}

postBtn.addEventListener("click", async () => {
  const text = postInput.value.trim();
  if (!text) return alert("Please type something.");
  const user = auth.currentUser;
  if (!user) return alert("Please sign in to post.");

  try {
    await db.collection("forum").add({
      uid: user.uid,
      avatar: user.photoURL || "assets/img/defaultpfp.png",
      name: hideName(user.displayName || "User"),
      text,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    postInput.value = "";
  } catch (error) {
    console.error("Could not publish forum post:", error);
    alert("Could not publish your post. Please try again.");
  }
});

db.collection("forum")
  .orderBy("createdAt", "desc")
  .onSnapshot(snap => {
    postFeed.replaceChildren();
    if (snap.empty) {
      postFeed.textContent = "No posts yet.";
      return;
    }

    snap.forEach(doc => postFeed.appendChild(createPostCard(doc.data())));
  }, error => {
    console.error("Could not load forum posts:", error);
    postFeed.textContent = "Unable to load posts right now.";
  });
