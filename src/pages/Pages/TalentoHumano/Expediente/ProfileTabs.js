import React from "react";
import { Nav, NavItem, NavLink } from "reactstrap";
import classnames from "classnames";

/**
 * ProfileTabs
 * Props:
 *   activeTab  — tab activo ("1" | "3" | "4")
 *   onTabChange — callback (tab: string) => void
 */
const ProfileTabs = ({ activeTab, onTabChange }) => {
  return (
    <Nav className="nav-tabs-custom rounded card-header-tabs border-bottom-0" role="tablist">
      <NavItem>
        <NavLink
          className={classnames({ active: activeTab === "1" })}
          onClick={() => onTabChange("1")}
          style={{ cursor: "pointer" }}
        >
          <i className="fas fa-home me-1"></i>
          Datos personales
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink
          className={classnames({ active: activeTab === "3" })}
          onClick={() => onTabChange("3")}
          style={{ cursor: "pointer" }}
        >
          <i className="far fa-envelope me-1"></i>
          Datos Laborales
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink
          className={classnames({ active: activeTab === "4" })}
          onClick={() => onTabChange("4")}
          style={{ cursor: "pointer" }}
        >
          <i className="far fa-envelope me-1"></i>
          Atestados
        </NavLink>
      </NavItem>
    </Nav>
  );
};

export default ProfileTabs;