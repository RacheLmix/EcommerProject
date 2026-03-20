import React from 'react';
import '../../style/uicss/Loader.css';

const Loader = ({ statusText = "Loading..." }) => {
    return (
        <div className="anime-loader">
            <div className="loader-spinner"></div>
            {statusText && <div className="loading-status">{statusText}</div>}
        </div>
    );
};

export default Loader;
