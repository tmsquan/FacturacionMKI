import '../../../assets/css/pandadev.css';
import { useState, useEffect } from 'react';
import avatar from '../../../assets/images/users/avatar-1.jpg';
import { getFotoBeca } from "../../../helpers/backend_helper.js";


const AvatarBeca = ({ 
    formulario,
    codcil,
}) => {
    const [imageAvatar, setImageAvatar] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        async function fetchImg() {
            const docfiles = {
                per_codcil_ingreso: codcil,
                per_codigo: formulario.prc_codsol,
                nombre: 'foto_',
            }
            try {
                const data = await getFotoBeca(docfiles);
                if (data) {
                    setImageAvatar(data);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        }
        fetchImg();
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
                        </div>
                        <p className="text-muted mb-0">Foto</p>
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
        </div>
    );
}

export default AvatarBeca;