import React from 'react';
import { PropTypes } from "prop-types";


const Icon = (props) => (
    // <span className="align-middle ml-3">
      <span className="material-icons mt-2">{props.icon}</span>
    /* </span> */
);

Icon.propTypes = {
  icon: PropTypes.string
};

export default Icon;
