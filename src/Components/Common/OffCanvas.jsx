//import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

export default function OffCanvas({
    id = "offcanvasDefault",
    title = "Opciones",
    placement = "bottom", // valores: 'top', 'bottom', 'start', 'end'
    scroll = true,
    backdrop = false,
    close = true,
    children
}) {
    return (
        <div
            className={`offcanvas offcanvas-${placement} bg-body-tertiary`}
            style={{height:"auto",maxHeight:"40vh"}}
            tabIndex="-1"
            id={id}
            aria-labelledby={`${id}Label`}
            data-bs-scroll={scroll}
            data-bs-backdrop={backdrop}
        >
            <div className="offcanvas-header">
                <h5 className="offcanvas-title" id={`${id}Label`}>
                    {title}
                </h5>
                <button
                    type="button"
                    className="btn-close"
                    data-bs-dismiss="offcanvas"
                    aria-label="Close"
                    hidden={!close}
                ></button>
            </div>
            <div className="offcanvas-body small">{children}</div>
        </div>
    );
}
