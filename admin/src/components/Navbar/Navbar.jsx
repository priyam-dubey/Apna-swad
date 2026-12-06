import React, { useContext } from "react";
import "./Navbar.css";
import { assets } from "../../assets/assets";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Navbar = () => {
  const { admin, logout } = useContext(StoreContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out of Admin Portal.");
    navigate("/");
  };

  return (
    <div className="navbar">
      <div className="navbar-brand">
        <div className="navbar-brand-icon">🍛</div>
        <span className="navbar-brand-name">
          Apna <span>Swad</span>
        </span>
        <span className="navbar-badge">Admin</span>
      </div>

      <div className="navbar-right">
        <img
          className="navbar-profile"
          src={assets.profile_image}
          alt="Admin"
        />
        {admin && (
          <button
            type="button"
            onClick={handleLogout}
            style={{
              marginLeft: "12px",
              padding: "6px 12px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;