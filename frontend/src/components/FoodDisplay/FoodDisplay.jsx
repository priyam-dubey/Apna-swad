import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category }) => {
  const { food_list, searchQuery, setSearchQuery } = useContext(StoreContext);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = food_list.filter((item) => {
    const matchesCategory = category === "All" || category === item.category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystacks = [item.name, item.description, item.category]
      .filter(Boolean)
      .map((v) => v.toLowerCase());
    return haystacks.some((text) => text.includes(normalizedQuery));
  });

  return (
    <div className="food-display" id="food-display">
      <div className="food-display-header">
        <h2>
          {normalizedQuery ? (
            <>
              Results for <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
            </>
          ) : category === "All" ? (
            <>
              Top dishes <span>near you</span>
            </>
          ) : (
            <>
              {category} <span>dishes</span>
            </>
          )}
        </h2>
        <span className="food-display-count">
          {filtered.length} {filtered.length === 1 ? "item" : "items"} found
        </span>
      </div>

      <div className="food-display-list">
        {filtered.length === 0 ? (
          <div className="food-display-empty">
            <p>No dishes found matching your search or category.</p>
            {normalizedQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ marginTop: "10px", padding: "6px 14px", cursor: "pointer" }}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          filtered.map((item) => (
            <FoodItem
              key={item._id}
              id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default FoodDisplay;