const container = document.getElementById("container");
const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const details = document.getElementById("details");


function displayData(meals) {
  container.innerHTML = "";
  details.innerHTML = "";

  if (!meals) {
    container.innerHTML = "<p>No recipes found</p>";
    return;
  }

  meals.forEach((meal) => {
    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
            <img src="${meal.strMealThumb}">
            <h3>${meal.strMeal}</h3>
        `;

    div.addEventListener("click", () => {
      getDetails(meal.idMeal);
    });

    container.appendChild(div);
  });
}


async function fetchRecipes(query) {
  loading.style.display = "block";
  container.innerHTML = "";
  details.innerHTML = "";

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`,
    );
    const data = await res.json();

    displayData(data.meals);
  } catch (error) {
    console.log("Error:", error);
    container.innerHTML = "<p>Something went wrong</p>";
  } finally {
    loading.style.display = "none";
  }
}


async function getDetails(id) {
  loading.style.display = "block";

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`,
    );
    const data = await res.json();

    const meal = data.meals[0];

    details.innerHTML = `
            <h2>${meal.strMeal}</h2>
            <img src="${meal.strMealThumb}" width="300">
            <p><b>Category:</b> ${meal.strCategory}</p>
            <p><b>Instructions:</b> ${meal.strInstructions}</p>
        `;
  } catch (error) {
    console.log("Error:", error);
    details.innerHTML = "<p>Error loading recipe</p>";
  } finally {
    loading.style.display = "none";
  }
}


searchBtn.addEventListener("click", () => {
  const value = searchInput.value.trim();

  if (value === "") {
    container.innerHTML = "<p>Please enter a recipe name</p>";
    return;
  }

  fetchRecipes(value);
});
