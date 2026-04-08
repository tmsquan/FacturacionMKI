import React, { useState, useRef } from 'react';
import '../../assets/css/popover.css'; // Asegúrate de crear este archivo CSS

const Popover = ({ content, children }) => {
    const [isVisible, setIsVisible] = useState(false);
    const popoverRef = useRef(null);

    const togglePopover = () => {
        setIsVisible(!isVisible);
    };

    return (
        <div className="popover-container" ref={popoverRef}>
            <div onClick={togglePopover} className="popover-trigger">
                {children}
            </div>
            {isVisible && (
                <div className="popover-content">
                    {content}
                </div>
            )}
        </div>
    );
};

export default Popover;