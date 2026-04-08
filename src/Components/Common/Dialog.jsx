import React,{forwardRef } from 'react'

const Dialog = forwardRef(({ children }, ref) => {
    return (
        <dialog ref={ref}>
            {children}
        </dialog>
    );
});

export default Dialog