import { useState } from 'react';
import { postChangePass } from "../../../helpers/backend_helper.js";

const CardResetPass = () => {
    const [form, setForm] = useState({
        newPassword: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState({
        new: false,
        confirm: false,
    });

    const [errors, setErrors] = useState({});
    const [resultMessage, setResultMessage] = useState({});

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const validate = () => {
        const errors = {};
        if (!form.newPassword) errors.newPassword = 'La nueva contraseña es obligatoria';
        if (form.newPassword && form.newPassword.length < 8)
            errors.newPassword = 'La nueva contraseña debe tener al menos 8 caracteres';
        if (form.newPassword !== form.confirmPassword)
            errors.confirmPassword = 'Las contraseñas no coinciden';
        return errors;
    };

    const fetchData = async (datos) => {
        try {
            const { response } = await postChangePass(datos);
            setResultMessage(response);
        } catch (error) {
            console.error('Error fetching:', error);
            return false;
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setResultMessage({});
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});

        // Aquí iría el llamado a la API para cambiar contraseña
        const response = await fetchData({ ...form, codper: user.id_usuario, username: user.carnet })

        if (response === true) {
            if (reference != null) {
                reference.current.close();
                const updatedUser = { ...user, password: true };
                dispatch(
                    loginSuccess({
                        user: updatedUser,
                        token: user.token
                    })
                );
                //dispatch(createLoginUser({ usuario: updatedUser, token }));
            }
            setForm({
                newPassword: '',
                confirmPassword: '',
            });
        } else {

        }
    };
    return (
        <div>
            <Card className="mt-4 card-bg-fill">
                <CardBody className="p-4">
                    <div className="mb-4">
                        <div className="avatar-lg mx-auto">
                            <div className="avatar-title bg-light-custom text-primary display-5 rounded-circle">
                                <i class="ri-shield-keyhole-line"></i>
                            </div>
                        </div>
                    </div>
                    <div className="p-2 mt-4">
                        <div className="text-muted text-center mb-4 mx-lg-3">
                            <h4 className="">Cambiar Contrase&ntilde;a</h4>
                            {/* <p>Por favor, ingrese los 4 dígitos del código enviado al correo.<span className="fw-semibold"> @pandadev.com</span></p> */}
                        </div>
                        <div className="row">
                            <div className="col-12">
                                {errorVerification &&
                                    <Alert className="border-0 alert-danger text-center mb-2 mx-2" role="alert">
                                        {errorVerification}
                                    </Alert>}
                            </div>
                        </div>
                        <form onSubmit={handleSubmit}>
                            {/* NUEVA CONTRASEÑA */}
                            <div className="mb-3 position-relative">
                                <label htmlFor="newPassword" className="form-label">Nueva Contraseña</label>
                                <div className="input-group input-group-sm mb-3">
                                    <input
                                        type={showPassword.new ? 'text' : 'password'}
                                        className={`form-control ${errors.newPassword || errors.samePassword ? 'is-invalid' : ''}`}
                                        id="newPassword"
                                        name="newPassword"
                                        value={form.newPassword}
                                        onChange={handleChange}
                                        tabIndex={2}
                                    />
                                    <div className="input-group-append">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                                        >
                                            {showPassword.new ? '🙈' : '👁️'}
                                        </button>
                                    </div>
                                    <div className="invalid-feedback">{errors.newPassword}</div>
                                    <div className="invalid-feedback">{errors.samePassword}</div>
                                </div>
                            </div>

                            {/* CONFIRMAR CONTRASEÑA */}
                            <div className="mb-3 position-relative">
                                <label htmlFor="confirmPassword" className="form-label">Confirmar Nueva Contraseña</label>
                                <div className="input-group input-group-sm mb-3">
                                    <input
                                        type={showPassword.confirm ? 'text' : 'password'}
                                        className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={form.confirmPassword}
                                        onChange={handleChange}
                                        tabIndex={3}
                                    />
                                    <div className="input-group-append">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                                        >
                                            {showPassword.confirm ? '🙈' : '👁️'}
                                        </button>
                                    </div>
                                    <div className="invalid-feedback">{errors.confirmPassword}</div>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary w-100" tabIndex={4}>
                                Cambiar Contraseña
                            </button>
                        </form>
                    </div>
                </CardBody>
            </Card>
        </div>
    )
}

export default CardResetPass