import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, Col, Row, Button, Alert } from 'reactstrap';
import { useForm } from "react-hook-form";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { getResetPass } from '../../../helpers/backend_helper';

const MySwal = withReactContent(Swal);
const MyLoader = withReactContent(Swal);

const CardVerificarCodigo = ({ token, setUsuario }) => {

    const [errorVerification, setErrorVerification] = useState(false);
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors }
    } = useForm();

    const resetInput = () => {
        setValue("d1", "");
        setValue("d2", "");
        setValue("d3", "");
        setValue("d4", "");
    };

    const getInputElement = (index) => {
        return document.getElementById('digit' + index + '-input');
    }

    const moveToNext = (index) => {
        if (getInputElement(index).value.length === 1) {
            if (index !== 4) {
                getInputElement(index + 1).focus();
                setErrorVerification(false);
            } /*else {
                getInputElement(index).blur();
                // Submit code
                console.log('submit code');
            }*/
        }
    }
    const verificarCodigo = async (codigo) => {
        try {
            MyLoader.fire({
                title: "Verificando",
                html: "<center>procesando...</center>",
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });


            const res = await getResetPass(token, codigo);
            MyLoader.close(); // Cerramos el modal de carga manualmente
            if (res.succeeded) {
                setUsuario(res.data);
            } else {
                setErrorVerification(res.message);
            }
        } catch (error) {
            MyLoader.close();
            MySwal.fire({
                icon: "error",
                title: "Error al guardar",
                text: error.message || "Algo salió mal.",
            });
        }
    }
    const onSubmit2 = (data) => {
        const resultado = Object.values(data).join("");
        verificarCodigo(resultado);
        resetInput();
    };

    return (
        <div>
            <Card className="mt-4 card-bg-fill">
                <CardBody className="p-4">
                    <div className="mb-4">
                        <div className="avatar-lg mx-auto">
                            <div className="avatar-title bg-light-custom text-primary display-5 rounded-circle">
                                <i className="ri-mail-line"></i>
                            </div>
                        </div>
                    </div>
                    <div className="p-2 mt-4">
                        <div className="text-muted text-center mb-4 mx-lg-3">
                            <h4 className="">Verifica tu Correo</h4>
                            <p>Por favor, ingrese los 4 dígitos del código enviado al correo.<span className="fw-semibold"> @pandadev.com</span></p>
                        </div>
                        <div className="row">
                            <div className="col-12">
                                {errorVerification && 
                                <Alert className="border-0 alert-danger text-center mb-2 mx-2" role="alert">
                                    {errorVerification}
                                </Alert>}
                            </div>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit2)}>
                            <Row>
                                <Col className="col-3">
                                    <div className="mb-3">
                                        <label htmlFor="digit1-input" className="visually-hidden">Digit 1</label>
                                        <input type="text"
                                            className="form-control form-control-lg bg-light-custom border-light text-center"
                                            maxLength="1"
                                            {...register("d1", { required: "Requerido" })}
                                            id="digit1-input" onKeyUp={() => moveToNext(1)}
                                        />
                                        {errors?.d1 && <span className="text-danger small">{errors.d1.message}</span>}
                                    </div>
                                </Col>
                                <Col className="col-3">
                                    <div className="mb-3">
                                        <label htmlFor="digit2-input" className="visually-hidden">Digit 2</label>
                                        <input type="text"
                                            className="form-control form-control-lg bg-light-custom border-light text-center"
                                            maxLength="1"
                                            {...register("d2", { required: "Requerido" })}
                                            id="digit2-input" onKeyUp={() => moveToNext(2)}
                                        />
                                        {errors?.d2 && <span className="text-danger small">{errors.d2.message}</span>}
                                    </div>
                                </Col>
                                <Col className="col-3">
                                    <div className="mb-3">
                                        <label htmlFor="digit3-input" className="visually-hidden">Digit 3</label>
                                        <input type="text"
                                            className="form-control form-control-lg bg-light-custom border-light text-center"
                                            {...register("d3", { required: "Requerido" })}
                                            maxLength="1"
                                            id="digit3-input" onKeyUp={() => moveToNext(3)}
                                        />
                                        {errors?.d3 && <span className="text-danger small">{errors.d3.message}</span>}
                                    </div>
                                </Col>
                                <Col className="col-3">
                                    <div className="mb-3">
                                        <label htmlFor="digit4-input" className="visually-hidden">Digit 4</label>
                                        <input type="text"
                                            className="form-control form-control-lg bg-light-custom border-light text-center"
                                            maxLength="1"
                                            id="digit4-input" onKeyUp={() => moveToNext(4)}
                                            {...register("d4", { required: "Requerido" })}
                                        />
                                        {errors?.d4 && <span className="text-danger small">{errors.d4.message}</span>}
                                    </div>
                                </Col>
                            </Row>
                            <div className="mt-3">
                                <Button color="primary" type='submit' className="w-100">Confirmar</Button>
                            </div>
                        </form>
                    </div>
                </CardBody>
            </Card>
            <div className="mt-4 text-center">
                {/* <p className="mb-0 text-light">¿No recibiste el código? <Link to="/auth-pass-reset-basic" className="fw-semibold text-primary text-decoration-underline"> Reenviar</Link> </p> */}
            </div>
        </div>
    )
}

export default CardVerificarCodigo