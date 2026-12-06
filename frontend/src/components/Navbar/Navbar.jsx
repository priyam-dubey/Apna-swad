import React, { useContext, useState } from "react";
import "./Navbar.css";
import { assets } from "../../assets/frontend_assets/assets";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const [showSearch, setShowSearch] = useState(false);
  const {
    getTotalCartAmount,
    token,
    setToken,
    setCartItems,
    searchQuery,
    setSearchQuery,
  } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken("");
    setCartItems({});
    toast.success("Logout Successfully");
    navigate("/");
  };

  const scrollToSection = (sectionId) => {
    const scrollToTarget = () => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    };
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scrollToTarget, 100);
    } else {
      scrollToTarget();
    }
  };

  const handleSectionNav = (sectionId, menuKey) => (e) => {
    e.preventDefault();
    setMenu(menuKey);
    scrollToSection(sectionId);
  };

  const handleSearchToggle = () => {
    setShowSearch((prev) => !prev);
    scrollToSection("food-display");
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setShowSearch(false);
  };

  return (
    <div className="navbar">
      <Link to="/" className="navbar-brand" onClick={() => setMenu("home")}>
        <div
          style={{
            width: "38px",
            height: "38px",
            background: "linear-gradient(135deg,#FF4500,#FF7A00)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "20px",
          }}
        >
          🍛
        </div>
        <span className="brand-name">
          Apna <span>Swad</span>
        </span>
      </Link>

      <ul className="navbar-menu">
        <Link
          to="/"
          onClick={() => setMenu("home")}
          className={menu === "home" ? "active" : ""}
        >
          Home
        </Link>
        <a
          href="#explore-menu"
          onClick={handleSectionNav("explore-menu", "menu")}
          className={menu === "menu" ? "active" : ""}
        >
          Menu
        </a>
        <a
          href="#app-download"
          onClick={handleSectionNav("app-download", "mobile-app")}
          className={menu === "mobile-app" ? "active" : ""}
        >
          Mobile App
        </a>
        <a
          href="#footer"
          onClick={handleSectionNav("footer", "contact-us")}
          className={menu === "contact-us" ? "active" : ""}
        >
          Contact Us
        </a>
      </ul>

      <div className="navbar-right">
        {showSearch && (
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search dishes..."
              autoFocus
              style={{
                padding: "6px 10px",
                borderRadius: "20px",
                border: "1px solid #ccc",
                fontSize: "14px",
                outline: "none",
              }}
            />
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "16px",
                padding: "0 4px",
              }}
            >
              ×
            </button>
          </div>
        )}
        <button className="icon-btn" onClick={handleSearchToggle} aria-label="Search">
          <img src={assets.search_icon} alt="" style={{ width: "18px" }} />
        </button>
        <div className="navbar-search-icon">
          <Link to="/cart">
            <button className="icon-btn">
              <img src={assets.basket_icon} alt="" style={{ width: "18px" }} />
            </button>
          </Link>
          <div className={getTotalCartAmount() === 0 ? "" : "dot"}></div>
        </div>
        {!token ? (
          <button className="signin-btn" onClick={() => setShowLogin(true)}>
            Sign In
          </button>
        ) : (
          <div className="navbar-profile">
            <button className="icon-btn">
              <img src={assets.profile_icon} alt="" style={{ width: "22px" }} />
            </button>
            <ul className="nav-profile-dropdown">
              <li onClick={() => navigate("/myorders")}>
                <img src={assets.bag_icon} alt="" />
                <p>Orders</p>
              </li>
              <hr />
              <li onClick={logout}>
                <img src={assets.logout_icon} alt="" />
                <p>Logout</p>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;