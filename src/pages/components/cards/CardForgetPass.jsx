import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Card, CardBody, Label } from 'reactstrap';
import { useForm } from "react-hook-form";

const CardForgetPass = () => {

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors }
    } = useForm();
    const onSubmit = (data) => {
        console.log('llego',data);

    };

    return (
        <div>
            <Card className="mt-4 card-bg-fill">
                <CardBody className="p-4">
                    <div className="text-center mt-2">
                        <h5 className="text-primary">Olvidó su contrase&ntilde;a?</h5>
                        <p className="text-muted">Cambie su contrase&ntilde;a en unos pasos</p>

                        <lord-icon
                            src="https://cdn.lordicon.com/rhvddzym.json"
                            trigger="loop"
                            colors="primary:#8c68cd"
                            className="avatar-xl"
                            style={{ width: "120px", height: "120px" }}>
                        </lord-icon>
                    </div>
                    <Alert className="border-0 alert-info text-center mb-2 mx-2" role="alert">
                        Ingrese su correo institucional <strong>@pandadev.com</strong> y su usuario <strong>carnet</strong><br />
                        Recibirá un código de verificación en su correo.
                    </Alert>
                    <div className="p-2">
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="mb-4">
                                <Label className="form-label">Carnet</Label>
                                <input
                                    type="text"
                                    className="form-control form-sm"
                                    placeholder="Ingrese el carnet "
                                    {...register("usuario", { required: "El carnet es requerido" })}
                                />
                                {errors?.usuario && <span className="text-danger small">{errors.usuario.message}</span>}
                            </div>
                            <div className="">
                                <Label className="form-label">Correo Institucional</Label>
                                <input
                                    type="email"
                                    className="form-control form-sm"
                                    placeholder="Ingrese Correo "
                                    {...register("correo", {
                                        required: "El correo es obligatorio",
                                        pattern: {
                                            value: /^[a-zA-Z0-9._%+-]+@pandadev\.com$/,
                                            message: "El correo debe ser del dominio @pandadev.com"
                                        }
                                    })}
                                />
                                {errors?.correo && <span className="text-danger small">{errors.correo.message}</span>}
                            </div>
                            <div className="text-center mt-4">
                                <button className="btn btn-primary w-100" type="submit">Obtener Código</button>
                            </div>
                        </form>
                    </div>
                </CardBody>
            </Card>
            <div className="mt-4 text-center">
                <p className="mb-0"><Link to="/login" className="fw-bold text-primary text-decoration-underline"> Recorde mi contraseña  </Link> </p>
            </div>
        </div>
    )
}

export default CardForgetPass;