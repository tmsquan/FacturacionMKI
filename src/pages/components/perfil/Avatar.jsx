import '../../../assets/css/pandadev.css';
import { useState, useEffect, useRef } from 'react'
import { useDispatch } from "react-redux";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import avatar from '../../../assets/images/users/avatar-1.jpg';
import EditarAvatar from "../../../Components/Common/EditarAvatar.jsx";
import { getImgNI } from "../../../helpers/backend_helper.js";
import { useProfile } from '../../../Components/Hooks/UserHooks.js';
import { loginSuccess } from "../../../slices/auth/login/reducer.js";
//import AvatarEditor from 'react-avatar-editor';

const MySwal = withReactContent(Swal);

const Avatar = ({ 
    data,
    setDatos, 
}) => {
    const formulario = data.formulario;
    
    const { userProfile: user } = useProfile();
    const dispatch = useDispatch();
    const dialogRef = useRef(null);
    const inputRef = useRef(null);

    const [imageAvatar, setImageAvatar] = useState(null);
    const [image, setImage] = useState(null);
    const [img, setImg] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    const abrirDialogo = () => {
        if (dialogRef.current) {
            dialogRef.current.showModal(); // o .show() si no quieres que sea modal
            //document.getElementById('titleDialog')?.focus();
        }
    };

    const cerrarDialogo = () => {
        if (dialogRef.current) {
            inputRef.current.value = "";
            dialogRef.current.close();
            setImg(null);
            setPreview(null);
            //document.getElementById('root')?.focus();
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
    const onSendImg = async (blobImg, nameImg, canvas) => {
        let codDoc = 0;
        if (Number(formulario.per_tipo_ingreso) === 1) {
            codDoc = 23;
        } else {
            codDoc = 24;
        }
        const docfiles = new FormData();
        docfiles.append('codigo', codDoc);
        docfiles.append('archivo', blobImg, nameImg);
        docfiles.append('per_codcil_ingreso', formulario.per_codcil_ingreso);
        docfiles.append('per_codigo', formulario.per_codigo);
        docfiles.append('nombre', 'foto_');
        try {
            await MySwal.fire({
                title: "Guardando",
                html: "<center>subiendo foto...</center>",
                timer: 1000,
                timerProgressBar: true,
                didOpen: async () => {
                    Swal.showLoading();
                }
            });

            const result = await postSaveFoto(docfiles);

            MySwal.close();

            if (result.succeeded) {
                dispatch(
                    loginSuccess({
                        user: { ...user, avatar: canvas },
                        token: user.token,
                    })
                );
                setImageAvatar(canvas);
                const docs = [
                    ...data.doc_per,
                    {
                        ni_coddoc: codDoc,
                        ni_codigo: "0",
                        ni_codper: formulario.per_codigo,
                        ni_estado: 1,
                        ni_fecha: getFormattedDate()
                    }
                ];
                setDatos({ ...data, doc_per: docs });
                await MySwal.fire({
                    icon: "success",
                    title: "Datos guardados",
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.onmouseenter = Swal.stopTimer;
                        toast.onmouseleave = Swal.resumeTimer;
                    },
                });
            } else {
                // Manejo de error si la API responde con fallo
                MySwal.fire({
                    icon: "error",
                    title: "Error al guardar",
                    text: result.message || "Intente nuevamente",
                    showConfirmButton: true,
                    confirmButtonText: "Entendido"
                });
            }
        } catch (er) {
            console.log('este es el error foto', er);
            MySwal.close();
        }
    };

    useEffect(() => {
        async function fetchImg() {
            const docfiles = {
                per_codcil_ingreso: formulario.per_codcil_ingreso,
                per_codigo: formulario.per_codigo,
                nombre: 'foto_',
            }
            try {
                const data = await getImgNI(docfiles);
                if (data) {
                    setImageAvatar(data);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        }
        if (user.avatar) {
            setImageAvatar(user.avatar);
        } else {
            fetchImg();
        }
        //if (validarFoto()) { fetchImg() }
    }, [])

    return (
        <div className="">
            <div className="card-bg-fill card">
                <div className=" card-body">
                    <div className="text-center">
                        <div className="profile-user position-relative d-inline-block mx-auto ">
                            <img 
                                src={imageAvatar || avatar} 
                                className="rounded-circle avatar-xl img-thumbnail user-profile-image" 
                                alt="user-profile" 
                                onClick={() => setIsOpen(true)}
                            />
                            <div className="avatar-xs p-0 rounded-circle profile-photo-edit">
                                <input
                                    id="profile-img-file-input"
                                    type="file"
                                    ref={inputRef}
                                    className="profile-img-file-input form-control"
                                    accept="image/jpeg,image/png,.jpeg,.jpg,.png"
                                    onChange={handleImageChange}
                                />
                                <label htmlFor="profile-img-file-input" className="profile-photo-edit avatar-xs form-label">
                                    <span className="avatar-title rounded-circle bg-light text-body">
                                        <i className="ri-camera-fill">
                                        </i>
                                    </span>
                                </label>
                            </div>
                        </div>
                        <p className="text-muted mb-0">Foto</p>
                        <h5 className="fs-6 text-muted mb-1">{user.usuario}</h5>
                    </div>
                </div>
            </div>
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        backgroundColor: "rgba(0,0,0,0.8)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 9999
                    }}
                >
                    <img
                        src={ imageAvatar || avatar}
                        alt="zoom"
                        style={{
                            maxWidth: "90%",
                            maxHeight: "90%",
                            borderRadius: "5px",
                            boxShadow: "0 0 20px rgba(255,255,255,0.3)"
                        }}
                    />
                </div>
            )}
            <div className="">
                <dialog ref={dialogRef} className="fullscreen-dialog bg-light">
                    <div className="contenido-dialogo">
                        <h2 className='text-center' id='titleDialog'>Editar Foto Expediente</h2>
                        <div className="">
                            <EditarAvatar
                                onSendImg={onSendImg}
                                setPreview={setPreview}
                                cerrarDialogo={cerrarDialogo}
                                image={img}
                                name={image && image.name}
                                pre={preview}
                            />
                        </div>
                    </div>
                </dialog>
            </div>
        </div>
    );
}

export default Avatar;
function getFormattedDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Mes comienza en 0
    const day = String(now.getDate()).padStart(2, '0');

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const milliseconds = String(now.getMilliseconds()).padStart(3, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
}