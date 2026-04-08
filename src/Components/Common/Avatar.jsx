//import '../../assets/css/pandadev.css';
import React, { useState, useEffect, useRef } from 'react'
import imgDefault from '../../assets/images/pandadev/avatar2.png';
import EditarAvatar from './EditarAvatar';
//import AvatarEditor from 'react-avatar-editor';

const Avatar = ({ onSendImg, foto }) => {
    const [image, setImage] = useState(null);
    const [img, setImg] = useState(null);
    const [preview, setPreview] = useState(null);
    const dialogRef = useRef(null);
    const inputRef = useRef(null);

    const abrirDialogo = () => {
        if (dialogRef.current) {
            dialogRef.current.showModal(); // o .show() si no quieres que sea modal
            document.getElementById('titleDialog')?.focus();
        }
    };

    const cerrarDialogo = () => {
        if (dialogRef.current) {
            inputRef.current.value = "";
            dialogRef.current.close();
            setImg(null);
        }
    };
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            abrirDialogo();
            setImage(file);
            //setPreview(URL.createObjectURL(file));
            setImg(URL.createObjectURL(file));
        }
    };
    useEffect(() => {
        if(foto){
            setPreview(foto);
        }
    }, [foto])


    return (
        <div className="container d-flex justify-content-center align-items-center pb-3">
            <div className="card shadow-lg p-4 text-center" style={{ maxWidth: '400px', width: '100%' }}>
                <h4 className="mb-4">Foto de Perfil</h4>

                <div className="position-relative mb-3">
                    <img
                        src={preview || imgDefault}
                        alt="Vista previa"
                        className="rounded-circle border"
                        style={{ width: '200px', height: '200px', objectFit: 'cover' }}
                    />
                    <label
                        htmlFor="fileInput"
                        className="btn btn-primary position-absolute bottom-0 end-0 rounded-circle"
                        style={{ transform: 'translate(25%, 25%)' }}
                    >
                        <i className=" ri-image-line fs-4"></i>
                    </label>
                    <input
                        id="fileInput"
                        ref={inputRef}
                        type="file"
                        accept="image/jpeg,image/png,.jpeg,.jpg,.png"
                        className="d-none"
                        onChange={handleImageChange}
                    />
                </div>

                {image && <p className="text-muted">{image.name}</p>}
                <p className="text-secondary small">Haz clic en el ícono para cambiar tu foto</p>
            </div>
            <div>
                <dialog ref={dialogRef} className="dialogo">
                    <div className="contenido-dialogo">
                        <h2 className='text-center' id='titleDialog'>Editar</h2>
                        <div className="">
                            <EditarAvatar
                                onSendImg={onSendImg}
                                setPreview={setPreview}
                                cerrarDialogo={cerrarDialogo}
                                image={img}
                                name={image && image.name}
                            />
                        </div>
                        {/* <button className="boton-cerrar" onClick={cerrarDialogo}>Cerrar</button> */}
                    </div>
                </dialog>
            </div>
        </div >
    );
}

export default Avatar