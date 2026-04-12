const container = document.getElementById("container");
const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("searchBtn");
const sortSelect = document.getElementById("sort");
const resetBtn = document.getElementById("resetBtn");
const favBtn = document.getElementById("favBtn");
const loading = document.getElementById("loading");
const details = document.getElementById("details");

let allMeals = [];


function displayData(meals, isFav = false) {
  container.innerHTML = "";
  details.innerHTML = "";

  if (!meals || meals.length === 0) {
    container.innerHTML = "<p>No recipes found</p>";
    return;
  }

  meals.forEach((meal) => {
    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
            <img src="${meal.strMealThumb}">
            <h3>${meal.strMeal}</h3>
            <button class="favBtn">❤️ Add</button>
            ${isFav ? '<button class="removeBtn">❌ Remove</button>' : ""}
        `;

    div.addEventListener("click", () => {
      getDetails(meal.idMeal);
    });

    
    const favButton = div.querySelector(".favBtn");
    favButton.addEventListener("click", (e) => {
      e.stopPropagation();
      addToFavorites(meal);
    });


    if (isFav) {
      const removeBtn = div.querySelector(".removeBtn");
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeFromFavorites(meal.idMeal);
      });
    }

    container.appendChild(div);
  });
}


async function fetchRecipes(query) {
  loading.style.display = "block";

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`,
    );
    const data = await res.json();

    allMeals = data.meals;
    displayData(allMeals);
  } catch {
    container.innerHTML = "<p>Error loading data</p>";
  } finally {
    loading.style.display = "none";
  }
}


sortSelect.addEventListener("change", () => {
  if (!allMeals) return;

  let sorted = [...allMeals];

  if (sortSelect.value === "az") {
    sorted.sort((a, b) => a.strMeal.localeCompare(b.strMeal));
  } else if (sortSelect.value === "za") {
    sorted.sort((a, b) => b.strMeal.localeCompare(a.strMeal));
  }

  displayData(sorted);
});


function addToFavorites(meal) {
  let favs = JSON.parse(localStorage.getItem("favorites")) || [];

  if (!favs.find((item) => item.idMeal === meal.idMeal)) {
    favs.push(meal);
    localStorage.setItem("favorites", JSON.stringify(favs));
    alert("Added to favorites ❤️");
  } else {
    alert("Already in favorites!");
  }
}


function removeFromFavorites(id) {
  let favs = JSON.parse(localStorage.getItem("favorites")) || [];

  let updated = favs.filter((item) => item.idMeal !== id);

  localStorage.setItem("favorites", JSON.stringify(updated));

  displayData(updated, true);
}


favBtn.addEventListener("click", () => {
  const favs = JSON.parse(localStorage.getItem("favorites")) || [];
  displayData(favs, true);
});


async function getDetails(id) {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`,
  );
  const data = await res.json();

  const meal = data.meals[0];

  details.innerHTML = `
        <h2>${meal.strMeal}</h2>
        <img src="${meal.strMealThumb}" width="300">
        <p><b>Category:</b> ${meal.strCategory}</p>
        <p>${meal.strInstructions}</p>
    `;

  
  details.scrollIntoView({ behavior: "smooth" });
}


searchBtn.addEventListener("click", () => {
  const value = searchInput.value.trim();
  if (value === "") return;
  fetchRecipes(value);
});


resetBtn.addEventListener("click", () => {
  container.innerHTML = "";
  details.innerHTML = "";
  searchInput.value = "";
});
