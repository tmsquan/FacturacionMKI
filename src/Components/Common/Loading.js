import React from "react";

const Loading = ({message = 'Cargando...'}) => {
  return (
    <div className="text-center my-4">
      <div className="loaderSection">
        <span className="loaderProceso"></span>
      </div>
      <p className="mt-2">{message}</p>
    </div>
  );
};

export default Loading;
