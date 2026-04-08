import { forwardRef, useImperativeHandle, useRef } from 'react';

const DialogChangePass = forwardRef((props, ref) => {
    const dialogRef = useRef(null);

    useImperativeHandle(ref, () => ({
        open: () => {
            dialogRef.current?.showModal();
        },
        close: () => {
            dialogRef.current?.close();
        }
    }));

    return (
        <dialog ref={dialogRef} className="fullscreen-dialog p-0">
            <div className="">
                <div className="bg-primary p-3">
                    <h5 className="m-0 text-light">{props.title || "Modal"}</h5>
                    {/* <button onClick={() => dialogRef.current.close()} className="btn btn-light btn-sm">
                        Cerrar
                    </button> */}
                </div>
                <div className="">
                    {props.children}
                </div>
            </div>
        </dialog>
    );
});

export default DialogChangePass;