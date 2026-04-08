import React, { useRef } from 'react';
import AvatarEditor from 'react-avatar-editor';
import { set } from 'react-hook-form';

export default function EditarAvatar({ image, cerrarDialogo, setPreview,onSendImg,name }) {
    const editorRef = useRef(null);

    const handleSave = () => {
        if (editorRef.current) {
            const canvas = editorRef.current.getImageScaledToCanvas().toDataURL();
            //console.log('Imagen base64:', canvas);
            setPreview(canvas);
            editorRef.current.getImageScaledToCanvas().toBlob((blob) => {
                // Puedes enviarlo vía fetch/Axios o crear un URL temporal:
                if (blob) {
                    onSendImg(blob,name);
                    cerrarDialogo();
                //const url = URL.createObjectURL(blob);
                //console.log(url);
                }
            });
        }
    };

    return (
        <div className='row'>
            <div className="col-12">
                <div className="container d-flex justify-content-center align-items-center pb-3 ">
                    <AvatarEditor
                        ref={editorRef}
                        image={image}
                        //width={300}
                        //height={350}
                        border={0}
                        scale={1}
                        rotate={0}
                    />
                </div>
            </div>
            <div className="col-12">
                <div className="container d-flex justify-content-evenly pb-3">
                    <button
                        onClick={handleSave}
                        className='btn btn-primary btn-sm'
                    >
                        Guardar
                    </button>
                    <button
                        onClick={cerrarDialogo}
                        className='btn btn-danger btn-sm'
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
}